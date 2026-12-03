import type { PipelineStepData } from "../types";

export const step08: PipelineStepData = {
  id: "zero-shot-subset",
  stepCode: "08",
  stageId: "classification",
  stageLabel: "Stage 03 · Classification",
  nodeTitle: "Zero-Shot NLI",
  nodeTag: "High-Purity",
  icon: "sparkles",
  position: { x: 915, y: 215 },
  title: "High-Relevance Subset & Zero-Shot Classification",
  summary:
    "High-purity policy interventions are evaluated with a zero-shot natural language inference model across 13 macroeconomic categories.",
  highlights: [
    "Isolates interventions with relevance probability above 0.99 to anchor clean economic discourse.",
    "Computes entailment probabilities over candidate policy topics without rigid keyword lists.",
    "Reveals how deliberation concentrates in core policy categories before subclass refinement.",
  ],
  outputLabel: "Macro-category probabilities",
  slotKey: "08-macro-distribution",
  visualTitle: "Zero-Shot Macroclass Distribution (High-Relevance Subset)",
  visualCaption:
    "Distribution of zero-shot assignments across the 13 macroeconomic categories.",
};
