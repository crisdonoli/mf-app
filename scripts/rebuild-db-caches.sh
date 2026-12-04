#!/usr/bin/env bash
# Rebuild mf-app disk caches (text_index, matrix_cache), restart backend,
# and clear speaker/search caches after migrating to a new fomc-data version.
#
# Usage:
#   ./scripts/rebuild-db-caches.sh dev  [--no-build] [--skip-index] [--skip-matrix]
#   ./scripts/rebuild-db-caches.sh prod [--no-build] [--skip-index] [--skip-matrix]

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
cd "${APP_ROOT}"

usage() {
  cat <<'EOF'
Usage: ./scripts/rebuild-db-caches.sh <dev|prod> [options]

Environments:
  dev           Use docker-compose.dev.yml  (miningfomc-backend-dev, SQLite)
  prod          Use docker-compose.prod.yml (miningfomc-backend, Postgres)

Options:
  --no-build    Skip `docker compose build backend` (only restart backend)
  --skip-index  Skip rebuilding fomc-data/text_index
  --skip-matrix Skip rebuilding fomc-data/matrix_cache
  -h, --help    Show this help message
EOF
}

if [[ $# -lt 1 ]]; then
  usage
  exit 1
fi

ENV_MODE=""
DO_BUILD=1
DO_INDEX=1
DO_MATRIX=1

for arg in "$@"; do
  case "${arg}" in
    dev|develop|development)
      ENV_MODE="dev"
      ;;
    prod|production)
      ENV_MODE="prod"
      ;;
    --no-build)
      DO_BUILD=0
      ;;
    --skip-index)
      DO_INDEX=0
      ;;
    --skip-matrix)
      DO_MATRIX=0
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "[rebuild] ERROR: Unknown argument '${arg}'" >&2
      usage
      exit 1
      ;;
  esac
done

if [[ -z "${ENV_MODE}" ]]; then
  echo "[rebuild] ERROR: You must specify 'dev' or 'prod'." >&2
  usage
  exit 1
fi

# Load .env if present (so HOST_FOMC_DATA_DIR, POSTGRES_USER, POSTGRES_DB are available)
if [[ -f "${APP_ROOT}/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "${APP_ROOT}/.env"
  set +a
fi

DATA_HOST_DIR="${HOST_FOMC_DATA_DIR:-${APP_ROOT}/fomc-data}"
DATA_HOST_DIR="$(cd "${DATA_HOST_DIR}" && pwd)"

if [[ "${ENV_MODE}" == "dev" ]]; then
  COMPOSE_FILE="docker-compose.dev.yml"
  BACKEND_CONTAINER="miningfomc-backend-dev"
else
  COMPOSE_FILE="docker-compose.prod.yml"
  BACKEND_CONTAINER="miningfomc-backend"
  POSTGRES_CONTAINER="miningfomc-postgres"
  PG_USER="${POSTGRES_USER:-miningfomc}"
  PG_DB="${POSTGRES_DB:-miningfomc}"
fi

echo "============================================================"
echo "[rebuild] Environment : ${ENV_MODE}"
echo "[rebuild] Compose     : ${COMPOSE_FILE}"
echo "[rebuild] Backend     : ${BACKEND_CONTAINER}"
echo "[rebuild] Data dir    : ${DATA_HOST_DIR}"
if [[ -f "${DATA_HOST_DIR}/VERSION.json" ]]; then
  DB_TAG="$(python3 -c "import json; d=json.load(open('${DATA_HOST_DIR}/VERSION.json')); print(d.get('tag','?'), d.get('fingerprint','?'))" 2>/dev/null || true)"
  echo "[rebuild] DB version  : ${DB_TAG}"
else
  echo "[rebuild] WARNING: ${DATA_HOST_DIR}/VERSION.json not found!"
fi
echo "============================================================"

# Ensure backend container is running so we can build caches inside its Python env
if ! docker ps --format '{{.Names}}' | grep -qx "${BACKEND_CONTAINER}"; then
  echo "[rebuild] Backend container '${BACKEND_CONTAINER}' is not running. Starting it..."
  docker compose -f "${COMPOSE_FILE}" up -d backend
fi

# 1. Rebuild inverted text index
if [[ "${DO_INDEX}" -eq 1 ]]; then
  echo "[rebuild] [1/4] Building inverted text_index..."
  docker exec -u 0 "${BACKEND_CONTAINER}" rm -rf /tmp/text_index /tmp/build_text_index.py || true
  docker cp "${APP_ROOT}/scripts/build_text_index.py" "${BACKEND_CONTAINER}:/tmp/build_text_index.py"
  docker exec "${BACKEND_CONTAINER}" python /tmp/build_text_index.py \
    --data-dir /fomc-data --output-dir /tmp/text_index --overwrite
  rm -rf "${DATA_HOST_DIR}/text_index"
  docker cp "${BACKEND_CONTAINER}:/tmp/text_index" "${DATA_HOST_DIR}/text_index"
  docker exec -u 0 "${BACKEND_CONTAINER}" rm -rf /tmp/text_index /tmp/build_text_index.py || true
  echo "[rebuild] text_index updated -> ${DATA_HOST_DIR}/text_index"
else
  echo "[rebuild] [1/4] Skipping text_index (--skip-index)"
fi

# 2. Rebuild matrix disk cache
if [[ "${DO_MATRIX}" -eq 1 ]]; then
  echo "[rebuild] [2/4] Building matrix_cache..."
  docker exec -u 0 "${BACKEND_CONTAINER}" rm -rf /tmp/matrix_cache /tmp/build_matrix_cache.py || true
  docker cp "${APP_ROOT}/scripts/build_matrix_cache.py" "${BACKEND_CONTAINER}:/tmp/build_matrix_cache.py"
  docker exec "${BACKEND_CONTAINER}" python /tmp/build_matrix_cache.py \
    --data-dir /fomc-data --output-dir /tmp/matrix_cache --overwrite
  rm -rf "${DATA_HOST_DIR}/matrix_cache"
  docker cp "${BACKEND_CONTAINER}:/tmp/matrix_cache" "${DATA_HOST_DIR}/matrix_cache"
  docker exec -u 0 "${BACKEND_CONTAINER}" rm -rf /tmp/matrix_cache /tmp/build_matrix_cache.py || true
  echo "[rebuild] matrix_cache updated -> ${DATA_HOST_DIR}/matrix_cache"
else
  echo "[rebuild] [2/4] Skipping matrix_cache (--skip-matrix)"
fi

# 3. Rebuild (optional) and restart backend container so it mounts fresh caches
echo "[rebuild] [3/4] Restarting backend (${COMPOSE_FILE})..."
if [[ "${DO_BUILD}" -eq 1 ]]; then
  docker compose -f "${COMPOSE_FILE}" build backend
fi
docker compose -f "${COMPOSE_FILE}" up -d --force-recreate backend

# 4. Clear speaker catalog cache + persistent search_cache + verify paths
echo "[rebuild] [4/4] Clearing caches and verifying resolved directories..."
docker exec "${BACKEND_CONTAINER}" python -c \
  "from app.core.query_engine import clear_speaker_catalog_cache; clear_speaker_catalog_cache(); print('speaker_catalog_cache cleared')"

if [[ "${ENV_MODE}" == "prod" ]]; then
  if docker ps --format '{{.Names}}' | grep -qx "${POSTGRES_CONTAINER}"; then
    docker exec "${POSTGRES_CONTAINER}" psql -U "${PG_USER}" -d "${PG_DB}" \
      -c "DELETE FROM search_cache;"
    echo "[rebuild] Postgres search_cache cleared."
  else
    echo "[rebuild] WARNING: Postgres container '${POSTGRES_CONTAINER}' not running; skipped search_cache cleanup."
  fi
else
  docker exec "${BACKEND_CONTAINER}" python -c "
import sqlite3, os
db_path = '/app/data/miningfomc.db'
if os.path.isfile(db_path):
    con = sqlite3.connect(db_path)
    cur = con.cursor()
    cur.execute(\"SELECT name FROM sqlite_master WHERE type='table' AND name='search_cache'\")
    if cur.fetchone():
        cur.execute('DELETE FROM search_cache')
        con.commit()
        print('SQLite search_cache cleared.')
    con.close()
"
fi

docker exec "${BACKEND_CONTAINER}" python -c \
  "from app.config import get_settings; s=get_settings(); print('text_index   :', s.resolve_text_index_dir()); print('matrix_cache :', s.resolve_matrix_cache_dir()); print('search_cache :', s.resolve_search_cache_dir())"

echo "[rebuild] Done (${ENV_MODE})."
