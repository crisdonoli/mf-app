import type { PipelineStepData } from "../types";

export const step12: PipelineStepData = {
  id: "dual-signal-pass",
  stepCode: "12",
  stageId: "classification",
  stageLabel: "Stage 03 · Classification",
  nodeTitle: "Dual-Signal Pass",
  nodeTag: "Cross-Check",
  icon: "check-circle",
  position: { x: 915, y: 358 },
  title: "Full-Database Zero-Shot Pass (Dual Signal)",
  summary:
    "A deduplicated zero-shot pass across every chunk in the database complements prototype similarity, giving researchers two independent topic signals.",
  highlights: [
    "Deduplicates identical text hashes before scoring all 13 macroclasses and 25 subclasses.",
    "Pairs prototype cosine similarity with zero-shot entailment probabilities and relevance scores.",
    "Lets users compare, threshold, and cross-validate findings in the Explorer and Comparator.",
  ],
  outputLabel: "Ready for Explorer & Comparator",
  slotKey: "12-full-zeroshot-pass",
  visualTitle: "Dual-Signal Per-Chunk Classification Architecture",
  visualCaption:
    "Every chunk carries both prototype similarity and zero-shot entailment probabilities.",
};
