import type { PipelineStepData } from "../types";

export const step11: PipelineStepData = {
  id: "cosine-extrapolation",
  stepCode: "11",
  stageId: "classification",
  stageLabel: "Stage 03 · Classification",
  nodeTitle: "Cosine Similitud",
  nodeTag: "Full Corpus",
  icon: "activity",
  position: { x: 655, y: 358 },
  title: "Extrapolation via Chunking & Cosine Similarity",
  summary:
    "Dense embeddings computed across all 18 document families are projected onto the class prototypes to score every chunk across the entire corpus.",
  highlights: [
    "Extends semantic scoring from transcripts to staff books, minutes, statements, and speeches.",
    "Measures cosine similarity (similitud) between each chunk vector and all 13 centered prototypes.",
    "Note: prototypes derive from spoken transcripts, introducing a mild style shift on formal texts.",
  ],
  outputLabel: "Corpus-wide similarity scores",
  slotKey: "11-cosine-extrapolation",
  secondarySlotKey: "11b-speech-extrapolation",
  primaryVisualLabel: "Transcript Matrix",
  secondaryVisualLabel: "Regional Speech Matrix",
  visualTitle: "Corpus-Wide Chunk-by-Prototype Cosine Similarity Heatmaps",
  visualCaption:
    "Cosine similarity projected across sequential transcript turns and regional Federal Reserve speeches.",
};
