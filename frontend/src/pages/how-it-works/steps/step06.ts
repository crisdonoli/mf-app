import type { PipelineStepData } from "../types";

export const step06: PipelineStepData = {
  id: "duckdb-parquet",
  stepCode: "06",
  stageId: "database",
  stageLabel: "Stage 02 · Database",
  nodeTitle: "DuckDB Engine",
  nodeTag: "Out-of-Core",
  icon: "cpu",
  position: { x: 395, y: 215 },
  title: "DuckDB Query Engine & Columnar Parquet Design",
  summary:
    "An in-process DuckDB engine evaluates filters lazily directly on disk, delivering sub-second queries without loading the corpus into RAM.",
  highlights: [
    "Reads only the columns needed for a query, skipping heavy text pages during metadata scans.",
    "Hive partitioning by document type and year prunes non-matching decades before decompression.",
    "ZSTD compression packs millions of rows and dense score matrices into a compact footprint.",
  ],
  outputLabel: "Sub-second query layer",
  slotKey: "06-parquet-duckdb",
  visualTitle: "Out-of-Core DuckDB + Columnar Parquet Architecture",
  visualCaption:
    "Lazy projection and partition pruning enable fast analytical queries under tight memory bounds.",
};
