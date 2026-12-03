import type { PipelineStepData } from "../types";

export const step04: PipelineStepData = {
  id: "agenda-linking",
  stepCode: "04",
  stageId: "elt",
  stageLabel: "Stage 01 · ELT",
  nodeTitle: "Agenda Linking",
  nodeTag: "Alignment",
  icon: "git-merge",
  position: { x: 915, y: 72 },
  title: "Relational Linking to Meeting Agenda Items",
  summary:
    "Every spoken transcript intervention is aligned sequentially to the specific FOMC agenda item under discussion.",
  highlights: [
    "Matches meeting agendas to transcripts across single- and two-day FOMC sessions.",
    "Combines lexical token overlap with relative meeting position to score candidate agenda items.",
    "Enforces sequential order across the meeting, linking 141,617 turns across 366 meetings.",
  ],
  outputLabel: "Agenda-tagged deliberations",
  slotKey: "04-agenda-linking",
  visualTitle: "Sequential Agenda-to-Intervention Alignment",
  visualCaption:
    "Deterministic sequence alignment maps each speaker turn to its corresponding agenda item.",
};
