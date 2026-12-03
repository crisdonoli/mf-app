import type { PipelineStepData } from "../types";

export const step01: PipelineStepData = {
  id: "raw-archival",
  stepCode: "01",
  stageId: "elt",
  stageLabel: "Stage 01 · ELT",
  nodeTitle: "Raw Archival",
  nodeTag: "1976–2020",
  icon: "download",
  position: { x: 135, y: 72 },
  title: "Automated Download & Raw Archival Storage",
  summary:
    "Historical FOMC schedules and FRED macroeconomic series from 1976 to 2020 are harvested automatically across 18 official document families.",
  highlights: [
    "Covers transcripts, agendas, Greenbooks/Tealbooks, Bluebooks, Beige Books, minutes, memos, and statements.",
    "Routes each release into an immutable raw hierarchy keyed by canonical ISO meeting date.",
    "Skips redundant mirrors automatically via SHA-256 content hashing for reproducible snapshots.",
  ],
  outputLabel: "Deduplicated raw archive",
  slotKey: "01-automated-download",
  visualTitle: "1976–2020 Automated Harvesting & Raw Storage",
  visualCaption:
    "Macroeconomic series and 18 FOMC document families archived by canonical meeting date.",
};
