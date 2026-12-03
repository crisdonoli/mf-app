import type { PipelineStepData } from "../types";

export const step02: PipelineStepData = {
  id: "structured-parsing",
  stepCode: "02",
  stageId: "elt",
  stageLabel: "Stage 01 · ELT",
  nodeTitle: "Genre Parsing",
  nodeTag: "Structural",
  icon: "file-text",
  position: { x: 395, y: 72 },
  title: "Genre-Specific Structured Parsing",
  summary:
    "Instead of uniform character splitting, each document family is segmented using structural rules tailored to its editorial layout.",
  highlights: [
    "Transcripts and press conferences split into individual speaker turns while isolating opening preambles.",
    "Staff books and minutes divide by Reserve Districts or section headings, verified with 99%+ text coverage.",
    "Slide decks separate figures and tables from prose, while historical agendas repair OCR numbering.",
  ],
  outputLabel: "Structured document chunks",
  slotKey: "02-structured-parsing",
  visualTitle: "Genre-Specific Structural Segmentation",
  visualCaption:
    "Tailored parsing rules preserve speaker turns, district sections, slide blocks, and agenda items.",
};
