export type StageId = "elt" | "database" | "classification";

export type StepIconName =
  | "download"
  | "file-text"
  | "users"
  | "git-merge"
  | "table"
  | "cpu"
  | "filter"
  | "sparkles"
  | "layers"
  | "compass"
  | "activity"
  | "check-circle";

export interface PipelineStepData {
  id: string;
  stepCode: string;
  stageId: StageId;
  stageLabel: string;
  /** Short title shown inside the network node (2-3 words). */
  nodeTitle: string;
  /** Short tag shown inside the network node. */
  nodeTag: string;
  icon: StepIconName;
  /** Node center coordinates in the 1080x430 SVG network canvas. */
  position: {
    x: number;
    y: number;
  };
  /** Full title shown in the detail panel. */
  title: string;
  /** Concise 1-2 sentence overview (no code snippets or dense math). */
  summary: string;
  /** 3 clean, scannable bullet points. */
  highlights: string[];
  /** What this module passes to the next step. */
  outputLabel: string;
  /** Optional static asset stem in src/static/how-it-works/ */
  slotKey?: string;
  secondarySlotKey?: string;
  primaryVisualLabel?: string;
  secondaryVisualLabel?: string;
  visualTitle?: string;
  visualCaption?: string;
}

export interface PipelineEdge {
  from: string;
  to: string;
}
