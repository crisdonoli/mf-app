/** Structured data, schemas, taxonomy hierarchy, chunking rules, and path-free
 * codebase excerpts for the How It Works scrollytelling page (/how-it-works).
 */

export interface TableColumnSpec {
  name: string;
  dtype: string;
  description: string;
  isKey?: boolean;
}

export interface DatabaseTableSpec {
  id: string;
  name: string;
  category: "Core Corpus" | "Relational Entities" | "Semantic & ML" | "Indexing & Audit";
  partitioning: string;
  footprint: string;
  description: string;
  columns: TableColumnSpec[];
}

export interface TaxonomyCategorySpec {
  id: string;
  label: string;
  definition: string;
  literatureRole: string;
  subclasses: { id: string; label: string }[];
}

export interface ChunkingRuleSpec {
  family: string;
  docTypes: string;
  parseWindow: string;
  canonicalUnit: string;
  identifierPattern: string;
}

// ============================================================================
// Path-Free Excerpts Directly From the MiningFOMC Codebase
// ============================================================================
export const PIPELINE_SNIPPETS = {
  fredSeries: `fred = Fred(api_key=os.getenv("FRED_API_KEY"))
series = {
    "fed_funds": "FEDFUNDS",
    "core_pce": "PCEPILFE",
    "cpi": "CPIAUCSL",
    "unemployment": "UNRATE",
    "yield_curve_10_2": "T10Y2Y",
    "nfci_financial_stress": "NFCI",
    "vix": "VIXCLS",
}
data = {name: fred.get_series(ticker) for name, ticker in series.items()}
macro_df = pd.DataFrame(data).sort_index().ffill()
macro_df["cpi_yoy"] = macro_df["cpi"].pct_change(12) * 100
macro_df["core_pce_yoy"] = macro_df["core_pce"].pct_change(12) * 100`,

  rawDownloadClassification: `BOOK_RULES = (
    ("gbpt1", "greenbook", "part-1"),
    ("gbpt2", "greenbook", "part-2"),
    ("gbsup", "greenbook", "supplement"),
    ("tealbooka", "greenbook", "part-a"),
    ("tealbookb", "greenbook", "part-b"),
    ("greenbook", "greenbook", "greenbook"),
)

FAMILY_RULES = (
    ("memos", re.compile(r"fomc\\d{8}memo\\d*\\.pdf$")),
    ("record_policies", re.compile(r"fomcropa")),
    ("minutes_of_actions", re.compile(r"fomcmoa")),
    ("minutes", re.compile(r"fomcminutes")),
    ("press_conferences", re.compile(r"fomcpresconf")),
    ("beige_books", re.compile(r"fomc\\d{8}beige|beigebook_?\\d{8}|fullreport\\d*")),
    ("bluebook", re.compile(r"bluebook")),
    ("redbooks", re.compile(r"redbook")),
    ("presentations", re.compile(r"material")),
    ("agendas", re.compile(r"agenda")),
    ("transcripts", re.compile(r"meeting\\.pdf|confcall|transcript")),
    ("statements", re.compile(r"monetary\\d{8}[a-z]?\\.html?$")),
)`,

  sha256AndDateExtraction: `def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

def full_date(*texts: str | None) -> str | None:
    for text in texts:
        if not text:
            continue
        for match in _DATE8_RE.finditer(text):
            year, month, day = match.groups()
            if _iso_ok(year, month, day):
                return f"{year}-{month}-{day}"
    for text in texts:
        if text:
            parsed = parse_long_date(text)
            if parsed:
                return parsed
    return None`,

  speakerTurnParsing: `SPEAKER_MARKER_RE = re.compile(
    r"^[ \\t]*(?P<title>VICE\\s+CHAIRMAN|VICE\\s+CHAIR|VICECHAIRMAN|VICECHAIR|"
    r"CHAIRMAN|CHAIR|CHER|MR\\.|MS\\.|MRS\\.|DR\\.)"
    r"\\s+(?P<last>[A-Z][A-Z\\-\\']+)[.:][ \\t]*",
    re.MULTILINE,
)

def parse_turns(text: str) -> list[Turn]:
    matches = list(SPEAKER_MARKER_RE.finditer(text))
    if not matches:
        return []
    turns: list[Turn] = []
    preamble = text[: matches[0].start()].strip()
    if preamble:
        turns.append(Turn(None, None, preamble))
    for i, m in enumerate(matches):
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        body = text[m.end():end].strip()
        speaker, role = normalize_speaker(m.group("title"), m.group("last"))
        turns.append(Turn(speaker, role, body))
    return turns`,

  coverageVerification: `def compute_coverage(source: str, chunk_texts: list[str], n: int = 5) -> float:
    """Fraction of source 5-grams preserved in the parsed chunk stream (0..1)."""
    src = norm_inline(source).split()
    if not src:
        return 1.0
    chunks = norm_inline(" ".join(chunk_texts)).split()
    if len(src) < n or len(chunks) < n:
        have = set(chunks)
        return sum(1 for w in src if w in have) / len(src)
    grams = {tuple(chunks[i:i + n]) for i in range(len(chunks) - n + 1)}
    total = len(src) - n + 1
    hits = sum(1 for i in range(total) if tuple(src[i:i + n]) in grams)
    return hits / total`,

  speechesNormalization: `def normalize_speech_columns(df: pd.DataFrame) -> pd.DataFrame:
    renamed = {}
    for col in df.columns:
        clean = str(col).strip()
        if clean.lower().startswith("dta1."):
            clean = clean[5:]
        key = clean.lower()
        if key in ("speacker", "speaker"):
            renamed[col] = "speaker"
        elif key in ("institution", "date", "gender", "title", "text"):
            renamed[col] = key
    out = df.rename(columns=renamed).copy()
    for required in ("institution", "date", "speaker", "gender", "title", "text"):
        if required not in out.columns:
            out[required] = ""
    return out`,

  preambleAttendeeExtraction: `_PRESENT_RE = re.compile(
    r"Those present were the following:|Those present:|PRESENT:|Present:|Attendance:",
    re.IGNORECASE,
)
_END_RE = re.compile(r"\\bTranscript of\\b", re.IGNORECASE)

# Merge keys on honorific + surname so distinct speakers sharing a surname
# (e.g. Governor vs. staff) remain separate, while chair_ joins modal gender:
SPEAKER_PREFIX_GENDER = {
    "mr": "m", "mrs": "f", "ms": "f",
    "chair": "", "vice_chair": "", "dr": "",
}`,

  participantFuzzyMatching: `def match_board_member(
    name_raw: str,
    name_norm: str,
    gender: str,
    board_members: list[dict],
    min_score: float = 85.0,
) -> tuple[dict | None, float]:
    cand_full = normalize_person_name(name_raw)
    cand_short = _strip_middle_names(cand_full)
    cand_tokens = cand_full.split()
    cand_surname = (name_norm or (cand_tokens[-1] if cand_tokens else "")).strip().lower()

    best_member, best_score = None, 0.0
    for bm in board_members:
        if not _gender_compatible(gender, bm["gender"]):
            continue
        if len(cand_tokens) >= 2:
            score = max(
                difflib.SequenceMatcher(None, c, v).ratio() * 100.0
                for c in (cand_full, cand_short)
                for v in bm["norm_variants"]
            )
        elif cand_surname:
            score = difflib.SequenceMatcher(None, cand_surname, bm["surname"]).ratio() * 100.0
        else:
            score = 0.0
        if score > best_score:
            best_score, best_member = score, bm

    if best_member is not None and best_score >= min_score:
        return best_member, round(best_score, 2)
    return None, 0.0`,

  agendaDynamicProgramming: `SIM_WEIGHT = 0.8
POSITION_SIGMA = 0.35

def _positional_prior(n: int, m: int) -> list[list[float]]:
    if n == 1 or m == 1:
        return [[1.0] * m for _ in range(n)]
    return [[math.exp(-0.5 * (((i / (n - 1)) - (j / (m - 1))) / POSITION_SIGMA) ** 2)
             for j in range(m)] for i in range(n)]

def _align(scores: list[list[float]]) -> list[int]:
    n, m = len(scores), len(scores[0])
    dp = [[0.0] * m for _ in range(n)]
    back = [[0] * m for _ in range(n)]
    dp[0] = list(scores[0])
    for i in range(1, n):
        best_value, best_j = dp[i - 1][0], 0
        for j in range(m):
            if dp[i - 1][j] > best_value:
                best_value, best_j = dp[i - 1][j], j
            dp[i][j] = scores[i][j] + best_value
            back[i][j] = best_j
    j = max(range(m), key=lambda k: dp[n - 1][k])
    path = [0] * n
    for i in range(n - 1, -1, -1):
        path[i], j = j, back[i][j]
    return path`,

  duckdbPushdownEngine: `def _connect_duckdb(self):
    conn = duckdb.connect(database=":memory:")
    conn.execute(f"SET memory_limit = '{self.settings.duckdb_memory_limit}'")
    conn.execute(f"SET threads = {int(self.settings.duckdb_threads)}")
    return conn

query_sql = f"""
    SELECT
        meeting_date,
        doc_type,
        MIN(year) AS year,
        COUNT(*) AS matched_chunks,
        COUNT(DISTINCT CASE WHEN speaker IS NOT NULL AND speaker != '' THEN speaker END) AS speaker_count,
        FIRST(LEFT(COALESCE(text_content, ''), 260) ORDER BY sequence_num) AS snippet
    FROM read_parquet(?, union_by_name=true)
    WHERE {where_sql}
    GROUP BY meeting_date, doc_type
    ORDER BY meeting_date DESC, doc_type ASC
    LIMIT ? OFFSET ?
"""`,

  parquetArrowSerialization: `def embedding_schema(dim: int) -> pa.Schema:
    return pa.schema([
        pa.field("chunk_id", pa.string(), nullable=False),
        pa.field("embedding", pa.list_(pa.float32(), dim), nullable=False),
    ])

similarity = pa.FixedSizeListArray.from_arrays(
    pa.array(matrix.reshape(-1), type=pa.float32()), n_classes
)
table = pa.table({
    "chunk_id": pa.array(ids, type=pa.string()),
    "similarity": similarity,
})
pq.write_table(table, target_stream, compression="zstd", compression_level=9)`,

  relevanceClassifier: `def _fit_vocab(texts, yb, top=1000):
    cr, ci = Counter(), Counter()
    for t, b in zip(texts, yb):
        (cr if b else ci).update(set(_tok(t)))
    vr = {w for w, _ in cr.most_common(top)} - {w for w, _ in ci.most_common(top)}
    vi = {w for w, _ in ci.most_common(top)} - {w for w, _ in cr.most_common(top)}
    return vr, vi

def build_input(X, interventions, yb=None, input_type="both", top=1000, vocab=None):
    Xe = _embed_matrix(X)
    if input_type == "embedding":
        return Xe
    if vocab is None:
        vocab = _fit_vocab(interventions, np.asarray(list(yb), int), top=top)
    Z = _apply_score(interventions, vocab)
    return Z if input_type == "score" else np.hstack([Xe, Z])`,

  zeroShotPipeline: `pipe = pipeline(
    "zero-shot-classification",
    model="facebook/bart-large-mnli",
    device=0 if torch.cuda.is_available() else -1,
    torch_dtype=torch.float16 if torch.cuda.is_available() else None,
)

pipeline_iterator = pipe(
    data_generator(data),
    candidate_labels=candidates,
    batch_size=batchsize,
)
for out in pipeline_iterator:
    label_to_score = dict(zip(out["labels"], out["scores"]))
    row = {"sequence": out["sequence"], **{lbl: label_to_score[lbl] for lbl in candidates}}`,

  taxonomyHierarchy: `MACRO_CATEGORIES = [
    "growth", "gdp_activity", "monetary_policy", "financial_conditions",
    "inflation", "operations", "communication", "labor_market",
    "fx_international", "discourse", "fiscal", "procedural", "irrelevant",
]

SUBCLASS_ORDER = {
    "growth": ["consumption", "business_investment", "housing", "industrial_production"],
    "gdp_activity": ["gdp_output", "productivity", "monetary_aggregates"],
    "monetary_policy": ["policy_stance", "rate_decision", "policy_framework", "policy_strategy"],
    "financial_conditions": ["market_conditions", "financial_stability", "market_functioning", "banking_stress"],
    "inflation": ["inflation_outlook", "inflation_expectations", "wage_inflation"],
    "operations": ["reserves", "open_market_operations", "balance_sheet", "liquidity_facilities"],
    "communication": ["statement_wording", "press_guidance", "forward_guidance"],
}`,

  prototypeMeanCentering: `def build_prototype(df, macro_classes):
    centered_centroids = []
    top_ratio = 0.20
    emb_matrix = np.stack(df["embedding"].values)  # Shape: [N, 1024]
    global_mean = emb_matrix.mean(axis=0)

    for i, class_name in enumerate(macro_classes):
        class_df = df[df["label"] == i]
        n_top = max(1, int(len(class_df) * top_ratio))
        top_embeddings = (
            class_df.sort_values(by=class_name, ascending=False)
            .head(n_top)["embedding"]
            .values
        )
        mean_vec = np.stack(top_embeddings).mean(axis=0)
        centered_vec = mean_vec - global_mean
        norm_vec = centered_vec / np.linalg.norm(centered_vec)
        centered_centroids.append(norm_vec)

    return np.stack(centered_centroids)`,

  slidingWindowsAndChunking: `MAX_WORDS = 400
MIN_WORDS = 300
OVERLAP_WORDS = 50
TURN_MAX_WORDS = 500

def window_paragraphs(text: str, min_words=MIN_WORDS, max_words=MAX_WORDS, overlap=OVERLAP_WORDS):
    paras = split_paragraphs(text, max_words)
    windows, cur, cur_w = [], [], 0
    for para in paras:
        pw = count_words(para)
        if cur and cur_w + pw > max_words:
            windows.append("\\n\\n".join(cur))
            tail, tw = [], 0
            for prev in reversed(cur):
                qw = count_words(prev)
                if tw + qw > overlap:
                    break
                tail.insert(0, prev)
                tw += qw
            cur, cur_w = tail, tw
        cur.append(para)
        cur_w += pw
    if cur:
        windows.append("\\n\\n".join(cur))
    return [w for w in windows if w.strip()]`,

  dotProductCosineProjection: `def _l2_normalize_rows(mat: np.ndarray) -> np.ndarray:
    out = np.array(mat, dtype=np.float32, order="C", copy=True)
    norms = np.linalg.norm(out, axis=1, keepdims=True)
    np.divide(out, np.maximum(norms, 1e-12), out=out)
    return out

def project_chunks(embeddings, W, *, normalize_embeddings: bool = False) -> np.ndarray:
    X = np.asarray(embeddings, dtype=np.float32)
    if normalize_embeddings:
        X = _l2_normalize_rows(X)
    prototypes = np.asarray(W, dtype=np.float32)
    return np.ascontiguousarray(X @ prototypes.T, dtype=np.float32)`,

  fullCorpusZeroShotDedupe: `CHUNK_STRATEGY_BY_DOC_TYPE = {
    "transcripts": "turn",
    "agenda_items": "agenda",
    "presentations": "presentation",
    "statements": "sentence_1to1",
    "longer_run_goals": "sentence_1to1",
    "beige_books": "sentence_split",
    "bluebook": "sentence_split",
    "greenbook": "sentence_split",
    "redbooks": "sentence_split",
    "minutes": "sentence_split",
    "memos": "sentence_split",
    "speeches": "sentence_split",
}

df["text_hash"] = df["text_content"].map(lambda t: md5(t.encode("utf-8")).hexdigest())
new_unique = df[~df.text_hash.isin(seen)].drop_duplicates("text_hash")
zero_shot_classify(new_unique, CANDIDATES, batchsize=300, pipe=pipe)`,
} as const;

// ============================================================================
// Stage 2: Complete Database Tables & Schemas
// ============================================================================
export const DATABASE_TABLES: DatabaseTableSpec[] = [
  {
    id: "text_metadata",
    name: "text_metadata",
    category: "Core Corpus",
    partitioning: "doc_type=<type> / year=<YYYY>",
    footprint: "428 partitions · 97.54 MB (ZSTD)",
    description:
      "Primary canonical text and structural metadata table covering 2,318,062 indexed chunks across all 1976–2020 FOMC document families, enriched with speaker roles, Reserve Districts, and linked agenda item labels.",
    columns: [
      { name: "chunk_id", dtype: "string", description: "Globally unique deterministic chunk identifier", isKey: true },
      { name: "meeting_date", dtype: "string", description: "ISO YYYY-MM-DD meeting or release date" },
      { name: "doc_type", dtype: "string", description: "Canonical document family (transcripts, greenbook, statements, ...)" },
      { name: "year", dtype: "int16", description: "Calendar year partition key (1976–2020)" },
      { name: "source_file", dtype: "string", description: "Originating archival document identifier" },
      { name: "sequence_num", dtype: "int32", description: "1-based sequential chunk order within each document date" },
      { name: "section", dtype: "string", description: "Detected heading, speech title, or linked agenda badge (Item N)" },
      { name: "speaker", dtype: "string", description: "Normalized speaker identifier or regional speech author" },
      { name: "speaker_role", dtype: "string", description: "Committee role (chair, vice_chair, member) or institution" },
      { name: "district", dtype: "string", description: "Federal Reserve District (Boston–San Francisco) for Beige/Redbooks & speeches" },
      { name: "dialogue_id", dtype: "int32", description: "Speaker turn index grouping sub-split monologues" },
      { name: "chunk_sub_id", dtype: "int32", description: "Sub-chunk or sentence index within a parent block" },
      { name: "text_content", dtype: "string", description: "Normalized text body (with [FIG]/[TABLE] tokens on slides)" },
      { name: "char_count", dtype: "int32", description: "Character length of text_content" },
      { name: "extraction_method", dtype: "string", description: "Segmentation provenance (deterministic, llm, speech_sentence)" },
    ],
  },
  {
    id: "agenda_items",
    name: "agenda_items",
    category: "Core Corpus",
    partitioning: "year=<YYYY>",
    footprint: "45 partitions · 192.44 KB (ZSTD)",
    description:
      "Structured FOMC meeting agendas parsed into numbered top-level points and lettered sub-items, correcting historical OCR numbering artifacts and discarding attachment appendices.",
    columns: [
      { name: "id_agenda", dtype: "string", description: "Reversible item key (agendas_YYYY-MM-DD_SS_UU)", isKey: true },
      { name: "date", dtype: "string", description: "ISO YYYY-MM-DD agenda date" },
      { name: "sec_n", dtype: "int32", description: "Top-level numbered agenda point (1, 2, ...)" },
      { name: "subsec_n", dtype: "int32", description: "0 for point title; 1..k for lettered sub-items" },
      { name: "text", dtype: "string", description: "Verbatim whitespace-normalized agenda item text" },
      { name: "source_file", dtype: "string", description: "Originating archival agenda identifier" },
    ],
  },
  {
    id: "transcript_items",
    name: "transcript_items",
    category: "Relational Entities",
    partitioning: "year=<YYYY>",
    footprint: "44 partitions · 31.11 MB (ZSTD)",
    description:
      "Deterministic alignment provenance linking 141,617 FOMC transcript interventions across 366 meetings to their discussed agenda point via IDF lexical coverage and monotone dynamic programming.",
    columns: [
      { name: "meeting_date", dtype: "string", description: "ISO YYYY-MM-DD transcript meeting date", isKey: true },
      { name: "year", dtype: "int16", description: "Meeting year partition key" },
      { name: "sequence", dtype: "int32", description: "Sequential utterance index within the meeting", isKey: true },
      { name: "name", dtype: "string", description: "Raw speaker name on the intervention" },
      { name: "n_utterance", dtype: "int32", description: "Utterance counter from the transcript table" },
      { name: "section", dtype: "string", description: "Original transcript section label if present" },
      { name: "text", dtype: "string", description: "Full intervention text scored against agenda points" },
      { name: "id_agenda", dtype: "string", description: "Matched meeting agenda identifier (±1–2 day tolerance)" },
      { name: "sec_n", dtype: "int32", description: "Assigned top-level FOMC agenda point number" },
      { name: "agenda_text", dtype: "string", description: "Concatenated agenda point description (up to 600 chars)" },
      { name: "score", dtype: "float32", description: "Blended lexical + Gaussian positional alignment score" },
    ],
  },
  {
    id: "speeches",
    name: "speeches",
    category: "Core Corpus",
    partitioning: "Consolidated + year=<YYYY> in text_metadata",
    footprint: "2,250 speeches · 268,158 sentences",
    description:
      "Harmonized regional Federal Reserve Bank speeches (1985–2019), standardizing heterogeneous regional schemas, speaker metadata, and multi-format dates before sentence-level expansion.",
    columns: [
      { name: "speech_id", dtype: "string", description: "Unique regional speech key (<ReserveBank>_<NNNN>)", isKey: true },
      { name: "state", dtype: "string", description: "Originating Federal Reserve Bank region" },
      { name: "institution", dtype: "string", description: "Speaker institutional affiliation" },
      { name: "date", dtype: "string", description: "Normalized ISO YYYY-MM-DD delivery date" },
      { name: "year", dtype: "int16", description: "Parsed delivery year" },
      { name: "speaker", dtype: "string", description: "Cleaned speaker full name" },
      { name: "gender", dtype: "string", description: "Speaker gender attribute when recorded" },
      { name: "title", dtype: "string", description: "Speech title" },
      { name: "text", dtype: "string", description: "Full speech body prior to sentence splitting" },
      { name: "source_file", dtype: "string", description: "Originating regional compendium identifier" },
    ],
  },
  {
    id: "participants",
    name: "participants",
    category: "Relational Entities",
    partitioning: "Flat catalog + year=<YYYY> meeting rosters",
    footprint: "1 catalog + 45 yearly files · 507 KB",
    description:
      "Deduplicated person-level directory merging transcript attendance preambles, speaker turn markers, historical membership rosters, and fuzzy-matched Board of Governors ground-truth records.",
    columns: [
      { name: "participant_id", dtype: "int32", description: "Unique canonical person identifier", isKey: true },
      { name: "board_member_name", dtype: "string", description: "Matched canonical Board Member name (empty if unmatched)" },
      { name: "institution", dtype: "string", description: "Matched Reserve Bank or Board institution" },
      { name: "match_score", dtype: "float64", description: "Fuzzy sequence similarity score (0–100; threshold >= 85)" },
      { name: "name_raw", dtype: "string", description: "Most informative full name observed in preambles" },
      { name: "name_norm", dtype: "string", description: "Typo-collapsed canonical lowercase surname" },
      { name: "gender", dtype: "string", description: "Resolved gender (Male / Female)" },
      { name: "role", dtype: "string", description: "Modal formal title (Chairman, President, Economist, ...)" },
      { name: "role_category", dtype: "string", description: "Normalized category (chair, vice_chair, member, staff, unknown)" },
      { name: "affiliation", dtype: "string", description: "Modal Reserve Bank or Board division" },
      { name: "source", dtype: "string", description: "Extraction origin (preamble, speaker, or both)" },
      { name: "n_turns", dtype: "int32", description: "Total spoken interventions across the corpus" },
      { name: "speaker_ids", dtype: "string", description: "Pipe-joined raw turn marker IDs attributed to this person" },
      { name: "roster_match", dtype: "bool", description: "True when a preamble-less speaker turn was rescued via term roster" },
    ],
  },
  {
    id: "member_participation",
    name: "member_participation",
    category: "Relational Entities",
    partitioning: "Sorted by (participant_id, year)",
    footprint: "Relational bridge table (ZSTD)",
    description:
      "Compact person-by-year bridge table recording annual meeting attendance counts, spoken intervention totals, and attended meeting identifiers without duplicating person attributes.",
    columns: [
      { name: "participant_id", dtype: "int32", description: "Foreign key referencing participants.participant_id", isKey: true },
      { name: "year", dtype: "int16", description: "Calendar year of participation", isKey: true },
      { name: "n_meetings", dtype: "int32", description: "Distinct FOMC meetings attended in that year" },
      { name: "n_turns", dtype: "int32", description: "Total spoken interventions delivered in that year" },
      { name: "meeting_ids", dtype: "string", description: "Pipe-delimited list of attended meeting IDs" },
    ],
  },
  {
    id: "text_embeddings",
    name: "text_embeddings",
    category: "Semantic & ML",
    partitioning: "model=bge-m3 / pooling=chunk / doc_type=* / year=*",
    footprint: "Upstream dense vector store (float32 ZSTD)",
    description:
      "Dense 1024-dimensional L2-normalized semantic embeddings computed with BAAI/bge-m3 (8,192-token window) across all canonical document chunks; also supports token-level unpooled representations.",
    columns: [
      { name: "chunk_id", dtype: "string", description: "Canonical chunk key joining 1:1 with text_metadata", isKey: true },
      { name: "embedding", dtype: "fixed_size_list<float32, 1024>", description: "Unit-norm 1024-d BGE-M3 dense vector" },
    ],
  },
  {
    id: "similarities",
    name: "similarities",
    category: "Semantic & ML",
    partitioning: "model=bge-m3 / pooling=chunk / doc_type=* / year=*",
    footprint: "428 partitions · 113.91 MB (ZSTD)",
    description:
      "Precomputed raw cosine similarity matrices (dot products against the 13 mean-centered, L2-normalized macroclass prototypes), supporting instant online softmax and slice/topic normalization.",
    columns: [
      { name: "chunk_id", dtype: "string", description: "Canonical chunk identifier", isKey: true },
      { name: "similarity", dtype: "fixed_size_list<float32, 13>", description: "13 raw cosine similarity scores in [-1, 1] + Arrow label metadata" },
    ],
  },
  {
    id: "labels_zero_shot",
    name: "labels / zero_shot",
    category: "Semantic & ML",
    partitioning: "doc_type=<type> / year=<YYYY>",
    footprint: "383 partitions · 38.55 MB (ZSTD)",
    description:
      "Full-database zero-shot classification distributions produced by facebook/bart-large-mnli across all 13 macroclasses and 25 granular subclasses, cast to float32 and Hive-partitioned for O(1) slice lookups.",
    columns: [
      { name: "chunk_id", dtype: "string", description: "Canonical chunk identifier", isKey: true },
      { name: "doc_type", dtype: "string", description: "Document family" },
      { name: "label", dtype: "int32", description: "Argmax macroclass index (0..12)" },
      { name: "label_name", dtype: "string", description: "Argmax macroclass identifier" },
      { name: "subclass_label_name", dtype: "string", description: "Argmax leaf subclass identifier (when applicable)" },
      { name: "p_relevant", dtype: "float32", description: "Associated relevance probability" },
      { name: "<13 macro + 25 subclass cols>", dtype: "float32", description: "Per-class entailment probabilities (growth, inflation, ..., banking_stress)" },
    ],
  },
  {
    id: "relevance_scores",
    name: "relevance / model",
    category: "Semantic & ML",
    partitioning: "Flat relevance_score.parquet + doc_type=* / year=*",
    footprint: "429 files · 9.19 MB (ZSTD)",
    description:
      "Supervised relevance probabilities (p_relevant) trained on manually labeled FOMC interventions (BGE-M3 embeddings + discriminative vocabulary score features) and evaluated across the full corpus.",
    columns: [
      { name: "chunk_id", dtype: "string", description: "Canonical chunk identifier", isKey: true },
      { name: "p_relevant", dtype: "float32", description: "Predicted probability in [0, 1] of substantive policy content" },
    ],
  },
  {
    id: "text_index",
    name: "text_index & accepted_fixes",
    category: "Indexing & Audit",
    partitioning: "year=<YYYY>/token_postings.parquet + accepted_fixes.parquet",
    footprint: "Sub-second lexical index + immutable audit ledger",
    description:
      "Auxiliary operational tables: yearly inverted token postings accelerating exact keyword pushdown in DuckDB, plus an atomic append-only ledger storing administrator-approved researcher label corrections without mutating source partitions.",
    columns: [
      { name: "token / username", dtype: "string", description: "Indexed lowercase token (text_index) or reviewer username (accepted_fixes)", isKey: true },
      { name: "doc_type", dtype: "string", description: "Target document family" },
      { name: "meeting_date / timestamp", dtype: "string", description: "ISO meeting date (text_index) or UTC approval timestamp (accepted_fixes)" },
      { name: "seq / original_table_id", dtype: "int32 / string", description: "Chunk sequence number or corrected entity/chunk identifier" },
      { name: "corrected_value", dtype: "string (JSON)", description: "Serialized approved label, agenda item, or probability fix" },
    ],
  },
];

// ============================================================================
// Stage 3: Literature-Grounded Taxonomy (13 Macroclasses & 25 Subclasses)
// ============================================================================
export const TAXONOMY_SPEC: TaxonomyCategorySpec[] = [
  {
    id: "growth",
    label: "Growth & Real Activity",
    definition: "Real output components, demand-side expenditure, housing, and industrial production.",
    literatureRole: "Output gap & aggregate demand channel in Taylor-type reaction functions.",
    subclasses: [
      { id: "consumption", label: "Consumption" },
      { id: "business_investment", label: "Business Investment" },
      { id: "housing", label: "Housing" },
      { id: "industrial_production", label: "Industrial Production" },
    ],
  },
  {
    id: "gdp_activity",
    label: "GDP & Aggregate Activity",
    definition: "Headline GDP/GNP trajectories, potential output/productivity, and monetary aggregates.",
    literatureRole: "Potential output estimation & historical Volcker-era monetary targeting (M1/M2).",
    subclasses: [
      { id: "gdp_output", label: "GDP & Real Output" },
      { id: "productivity", label: "Productivity & Potential" },
      { id: "monetary_aggregates", label: "Monetary Aggregates" },
    ],
  },
  {
    id: "monetary_policy",
    label: "Monetary Policy",
    definition: "Policy stance, federal funds target decisions, institutional framework, and forward strategy.",
    literatureRole: "Core policy rule deliberation, asymmetric risk assessment, and regime design.",
    subclasses: [
      { id: "policy_stance", label: "Policy Stance" },
      { id: "rate_decision", label: "Rate Decision" },
      { id: "policy_framework", label: "Policy Framework" },
      { id: "policy_strategy", label: "Policy Strategy" },
    ],
  },
  {
    id: "financial_conditions",
    label: "Financial Conditions",
    definition: "Asset valuations, credit spreads, market liquidity functioning, and banking/systemic stress.",
    literatureRole: "Credit channel, macro-financial linkages, and lender-of-last-resort stability.",
    subclasses: [
      { id: "market_conditions", label: "Market Conditions" },
      { id: "financial_stability", label: "Financial Stability" },
      { id: "market_functioning", label: "Market Functioning" },
      { id: "banking_stress", label: "Banking Stress" },
    ],
  },
  {
    id: "inflation",
    label: "Inflation",
    definition: "Realized CPI/PCE dynamics, wage-push cost pressures, and long-run expectations anchoring.",
    literatureRole: "Price-stability leg of the dual mandate & New Keynesian expectations channel.",
    subclasses: [
      { id: "inflation_outlook", label: "Inflation Outlook" },
      { id: "inflation_expectations", label: "Inflation Expectations" },
      { id: "wage_inflation", label: "Wage Inflation" },
    ],
  },
  {
    id: "operations",
    label: "Operations & Balance Sheet",
    definition: "Open market Desk operations, SOMA holdings, reserve supply, QE, and emergency facilities.",
    literatureRole: "Operational implementation, corridor/floor reserve regimes, and unconventional policy.",
    subclasses: [
      { id: "reserves", label: "Reserves" },
      { id: "open_market_operations", label: "Open Market Operations" },
      { id: "balance_sheet", label: "Balance Sheet" },
      { id: "liquidity_facilities", label: "Liquidity Facilities" },
    ],
  },
  {
    id: "communication",
    label: "Communication & Guidance",
    definition: "Post-meeting statement wording, press conference guidance, and Odyssey/Delphic forward guidance.",
    literatureRole: "Central bank transparency & expectations management via public signaling.",
    subclasses: [
      { id: "statement_wording", label: "Statement Wording" },
      { id: "press_guidance", label: "Press Guidance" },
      { id: "forward_guidance", label: "Forward Guidance" },
    ],
  },
  {
    id: "labor_market",
    label: "Labor Market",
    definition: "Payroll employment, unemployment vs. NAIRU, participation rates, and labor-market slack.",
    literatureRole: "Maximum-employment mandate & Phillips-curve slack assessment.",
    subclasses: [],
  },
  {
    id: "fx_international",
    label: "FX & International",
    definition: "Dollar exchange rates, FX Desk intervention, central bank swap lines, and global spillovers.",
    literatureRole: "Open-economy transmission, global dollar funding, and external shocks.",
    subclasses: [],
  },
  {
    id: "fiscal",
    label: "Fiscal Policy",
    definition: "Federal taxation, government expenditure, budget deficits, debt ceiling, and fiscal impulse.",
    literatureRole: "Fiscal-monetary policy mix & sovereign issuance effects on term premia.",
    subclasses: [],
  },
  {
    id: "procedural",
    label: "Procedural",
    definition: "Parliamentary motions, approval of minutes, formal roll-call votes, and attendance.",
    literatureRole: "Separates institutional governance mechanics from substantive economic debate.",
    subclasses: [],
  },
  {
    id: "discourse",
    label: "Discourse Scaffolding",
    definition: "Conversational turn-taking, floor handoffs, acknowledgments, and clarifying prompts.",
    literatureRole: "Isolates spoken deliberation scaffolding in verbatim transcripts.",
    subclasses: [],
  },
  {
    id: "irrelevant",
    label: "Off-Topic / Irrelevant",
    definition: "Social remarks, humor, weather, and personal banter unrelated to monetary policy.",
    literatureRole: "Prevents non-economic small talk from contaminating topic prevalence series.",
    subclasses: [],
  },
];

// ============================================================================
// Stage 3.5: Cross-Document Chunking & Windowing Strategy
// ============================================================================
export const CHUNKING_STRATEGIES: ChunkingRuleSpec[] = [
  {
    family: "Verbatim Transcripts",
    docTypes: "transcripts, press_conferences",
    parseWindow: "Sliding paragraph windows (300–400 words, 50-word overlap) on preambles; fixed 500-word cap sub-splitting long monologues + local sequential window (i ± w)",
    canonicalUnit: "Complete speaker intervention grouped by (source_file, dialogue_id)",
    identifierPattern: "transcripts_YYYY-MM-DD_NNNNNN",
  },
  {
    family: "Staff Books",
    docTypes: "greenbook, bluebook, beige_books, redbooks",
    parseWindow: "12 Reserve-District blocks or section headings -> 300–400 word sliding windows (50-word overlap)",
    canonicalUnit: "Individual sentence split from each window block",
    identifierPattern: "<book>_YYYY-MM-DD_NNNNNN_s0000",
  },
  {
    family: "Minutes & Historical Records",
    docTypes: "minutes, minutes_of_actions, record_policies, memoranda_of_discussion",
    parseWindow: "Heading-delimited sections -> 300–400 word sliding windows (50-word overlap)",
    canonicalUnit: "Individual sentence split from each window block",
    identifierPattern: "<record>_YYYY-MM-DD_NNNNNN_s0000",
  },
  {
    family: "Regional Fed Speeches",
    docTypes: "speeches (1985–2019)",
    parseWindow: "Full normalized regional Reserve Bank speech text",
    canonicalUnit: "Individual sentence chunk mapped back to parent speech_id",
    identifierPattern: "<State>_NNNN_s0000",
  },
  {
    family: "Meeting Agendas",
    docTypes: "agenda_items",
    parseWindow: "Structured numbered points (sec_n) and lettered sub-items (subsec_n)",
    canonicalUnit: "One canonical chunk per agenda item or sub-item",
    identifierPattern: "agendas_YYYY-MM-DD_SS_UU",
  },
  {
    family: "Presentations & Releases",
    docTypes: "presentations, statements, sep, memos, longer_run_goals",
    parseWindow: "Typed slide blocks (text / vector chart / table) & sentence releases",
    canonicalUnit: "Sentence-level text + normalized [FIG] and [TABLE] visual tokens",
    identifierPattern: "<type>_YYYY-MM-DD_NNNNNN",
  },
];
