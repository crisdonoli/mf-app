import type { PipelineStepData } from "../types";

export const step07: PipelineStepData = {
  id: "relevance-filtering",
  stepCode: "07",
  stageId: "classification",
  stageLabel: "Stage 03 · Classification",
  nodeTitle: "Relevance Filter",
  nodeTag: "Supervised",
  icon: "filter",
  position: { x: 655, y: 215 },
  title: "Manual Relevance Labeling & Supervised Filtering",
  summary:
    "FOMC transcripts mix substantive policy debate with procedural votes and small talk. A supervised classifier scores each turn so non-policy noise can be filtered out.",
  highlights: [
    "Trained on a stratified sample of 1,492 manually labeled interventions across ~195 meetings.",
    "Combines semantic embeddings with discriminative lexical features to separate policy from banter.",
    "Produces calibrated relevance probabilities between 0 and 1 for every intervention.",
  ],
  outputLabel: "Relevance-scored turns",
  slotKey: "07-relevance-distribution",
  visualTitle: "Predicted Relevance Probability Distribution",
  visualCaption:
    "Bimodal distribution separating procedural banter near 0 from substantive economic deliberation near 1.",
};
