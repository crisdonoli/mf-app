import type { PipelineStepData } from "../types";

export const step05: PipelineStepData = {
  id: "database-schemas",
  stepCode: "05",
  stageId: "database",
  stageLabel: "Stage 02 · Database",
  nodeTitle: "Parquet Tables",
  nodeTag: "11 Schemas",
  icon: "table",
  position: { x: 135, y: 215 },
  title: "Relational Database Tables & Typed Schemas",
  summary:
    "All text chunks, speaker rosters, agenda links, and model scores compile into a versioned relational store of 2.32M indexed chunks.",
  highlights: [
    "Organized across 11 specialized Apache Parquet tables totaling under 300 MB.",
    "Normalized keys (chunk, meeting date, participant, agenda item) enable instant 1:1 joins.",
    "Typed columnar schemas preserve numeric precision for similarity vectors and probabilities.",
  ],
  outputLabel: "Versioned Parquet tables",
  slotKey: "05-database-schemas",
  visualTitle: "Relational Database Table & Schema Catalog",
  visualCaption:
    "Eleven linked Parquet tables connecting text, metadata, rosters, and topic scores.",
};
