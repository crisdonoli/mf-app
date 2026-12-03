import type { PipelineStepData } from "../types";

export const step03: PipelineStepData = {
  id: "speeches-participants",
  stepCode: "03",
  stageId: "elt",
  stageLabel: "Stage 01 · ELT",
  nodeTitle: "Speeches & Staff",
  nodeTag: "Entity Link",
  icon: "users",
  position: { x: 655, y: 72 },
  title: "Origin of Speeches, Participants & Entity Matching",
  summary:
    "Regional Reserve Bank speeches and meeting attendees are harmonized and matched against official Federal Reserve Board Member records.",
  highlights: [
    "Assembles 2,250 regional speeches (1985–2019) into standardized sentence-level records.",
    "Captures both speaking members and non-speaking staff from transcript attendance preambles.",
    "Resolves OCR surname typos and links each individual to a canonical participant profile.",
  ],
  outputLabel: "Canonical speaker identities",
  slotKey: "03-speeches-participants",
  visualTitle: "Speeches, Preamble Rosters & Entity Matching",
  visualCaption:
    "Regional speeches and meeting rosters normalized against official Board Member records.",
};
