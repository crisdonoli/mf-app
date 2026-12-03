import type { PipelineEdge, PipelineStepData } from "../types";
import { step01 } from "./step01";
import { step02 } from "./step02";
import { step03 } from "./step03";
import { step04 } from "./step04";
import { step05 } from "./step05";
import { step06 } from "./step06";
import { step07 } from "./step07";
import { step08 } from "./step08";
import { step09 } from "./step09";
import { step10 } from "./step10";
import { step11 } from "./step11";
import { step12 } from "./step12";

export const PIPELINE_STEPS: PipelineStepData[] = [
  step01,
  step02,
  step03,
  step04,
  step05,
  step06,
  step07,
  step08,
  step09,
  step10,
  step11,
  step12,
];

export const PIPELINE_EDGES: PipelineEdge[] = [
  { from: "raw-archival", to: "structured-parsing" },
  { from: "structured-parsing", to: "speeches-participants" },
  { from: "speeches-participants", to: "agenda-linking" },
  { from: "agenda-linking", to: "database-schemas" },
  { from: "database-schemas", to: "duckdb-parquet" },
  { from: "duckdb-parquet", to: "relevance-filtering" },
  { from: "relevance-filtering", to: "zero-shot-subset" },
  { from: "zero-shot-subset", to: "taxonomy-subclasses" },
  { from: "taxonomy-subclasses", to: "mean-prototypes" },
  { from: "mean-prototypes", to: "cosine-extrapolation" },
  { from: "cosine-extrapolation", to: "dual-signal-pass" },
];
