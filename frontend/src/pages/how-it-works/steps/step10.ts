import type { PipelineStepData } from "../types";

export const step10: PipelineStepData = {
  id: "mean-prototypes",
  stepCode: "10",
  stageId: "classification",
  stageLabel: "Stage 03 · Classification",
  nodeTitle: "Mean Prototypes",
  nodeTag: "Centered",
  icon: "compass",
  position: { x: 395, y: 358 },
  title: "Prototype Construction & Global Mean Centering",
  summary:
    "Top-confidence interventions for each class are averaged into semantic prototype vectors, with the global discourse mean subtracted to sharpen topic separation.",
  highlights: [
    "Selects the top 20% highest-confidence interventions per class to build each semantic anchor.",
    "Subtracts the global FOMC embedding mean to remove shared central-banking vocabulary bias.",
    "Restores crisp angular contrast across all 13 macroeconomic prototypes.",
  ],
  outputLabel: "Normalized class prototypes",
  slotKey: "10-prototype-similarity",
  visualTitle: "Pairwise Cosine Similarity of Mean-Centered Prototypes",
  visualCaption:
    "Subtracting the global embedding mean before normalization reveals sharp contrast across prototypes.",
};
