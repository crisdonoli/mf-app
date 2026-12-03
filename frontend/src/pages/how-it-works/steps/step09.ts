import type { PipelineStepData } from "../types";

export const step09: PipelineStepData = {
  id: "taxonomy-subclasses",
  stepCode: "09",
  stageId: "classification",
  stageLabel: "Stage 03 · Classification",
  nodeTitle: "Taxonomy Tree",
  nodeTag: "13 / 25 Classes",
  icon: "layers",
  position: { x: 135, y: 358 },
  title: "Literature-Grounded Taxonomy & Subclass Disaggregation",
  summary:
    "A 13-macroclass taxonomy grounded in monetary-economics literature branches into 25 granular subclasses to balance category volume and isolate specific mechanisms.",
  highlights: [
    "Covers dual-mandate goals, policy instruments, financial stability, fiscal policy, and communication.",
    "Splits broad categories like Growth, Inflation, and Financial Conditions into 25 focused subclasses.",
    "Separates distinct economic channels (such as Banking Stress vs. Market Functioning).",
  ],
  outputLabel: "13 macro / 25 subclass schema",
  slotKey: "09-taxonomy-subclasses",
  secondarySlotKey: "09b-subclass-distribution",
  primaryVisualLabel: "Taxonomy Tree",
  secondaryVisualLabel: "Subclass Counts",
  visualTitle: "13 Macroclasses Disaggregated into 25 Granular Subclasses",
  visualCaption:
    "Broad macroclasses branch into 25 economically grounded subclasses to balance leaf counts.",
};
