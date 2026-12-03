import React from "react";
import {
  Activity,
  ArrowDown,
  CheckCircle2,
  Compass,
  Cpu,
  Download,
  FileText,
  Filter,
  GitMerge,
  Layers,
  Sparkles,
  Table2,
  Users,
} from "lucide-react";
import type {
  PipelineEdge,
  PipelineStepData,
  StageId,
  StepIconName,
} from "./types";

interface PipelineNetworkProps {
  steps: PipelineStepData[];
  edges: PipelineEdge[];
  selectedId: string;
  onSelect: (id: string) => void;
}

const STEP_ICON_MAP: Record<
  StepIconName,
  React.ComponentType<{ className?: string }>
> = {
  download: Download,
  "file-text": FileText,
  users: Users,
  "git-merge": GitMerge,
  table: Table2,
  cpu: Cpu,
  filter: Filter,
  sparkles: Sparkles,
  layers: Layers,
  compass: Compass,
  activity: Activity,
  "check-circle": CheckCircle2,
};

const STAGE_BADGE_STYLES: Record<StageId, string> = {
  elt: "border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  database:
    "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  classification:
    "border-accent/40 bg-accent-soft text-accent-dark",
};

const VIEWBOX_WIDTH = 1080;
const VIEWBOX_HEIGHT = 430;
const NODE_HALF_W = 86;
const NODE_HALF_H = 34;

function buildEdgePath(from: PipelineStepData, to: PipelineStepData): string {
  const x1 = from.position.x;
  const y1 = from.position.y;
  const x2 = to.position.x;
  const y2 = to.position.y;

  // Same row: straight horizontal connector
  if (Math.abs(y1 - y2) < 10) {
    const startX = x1 + NODE_HALF_W;
    const endX = x2 - NODE_HALF_W - 6;
    return `M ${startX} ${y1} L ${endX} ${y2}`;
  }

  // Row wrap-around (e.g., 04 -> 05, 08 -> 09): clean rounded orthogonal S-path
  const startY = y1 + NODE_HALF_H;
  const endY = y2 - NODE_HALF_H - 6;
  const midY = (startY + endY) / 2;
  const r = 12;
  const dir = x2 < x1 ? -1 : 1;

  return [
    `M ${x1} ${startY}`,
    `L ${x1} ${midY - r}`,
    `Q ${x1} ${midY}, ${x1 + dir * r} ${midY}`,
    `L ${x2 - dir * r} ${midY}`,
    `Q ${x2} ${midY}, ${x2} ${midY + r}`,
    `L ${x2} ${endY}`,
  ].join(" ");
}

export const PipelineNetwork: React.FC<PipelineNetworkProps> = ({
  steps,
  edges,
  selectedId,
  onSelect,
}) => {
  const stepById = React.useMemo(() => {
    const map = new Map<string, PipelineStepData>();
    for (const s of steps) map.set(s.id, s);
    return map;
  }, [steps]);

  return (
    <div className="panel p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-muted">
          Pipeline Network · Click any node to inspect module
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`mono-tag text-[10px] ${STAGE_BADGE_STYLES.elt}`}>
            01–04 · ELT
          </span>
          <span
            className={`mono-tag text-[10px] ${STAGE_BADGE_STYLES.database}`}
          >
            05–06 · DATABASE
          </span>
          <span
            className={`mono-tag text-[10px] ${STAGE_BADGE_STYLES.classification}`}
          >
            07–12 · CLASSIFICATION
          </span>
        </div>
      </div>

      {/* Desktop & Tablet Interactive Node-Edge Network */}
      <div className="hidden md:block relative w-full overflow-hidden rounded-sm border border-border bg-canvas">
        <div
          className="relative w-full"
          style={{ aspectRatio: `${VIEWBOX_WIDTH} / ${VIEWBOX_HEIGHT}` }}
        >
          <svg
            viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="hiw-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path
                  d="M 0 1.5 L 8 5 L 0 8.5 z"
                  className="fill-slate-400 dark:fill-slate-600"
                />
              </marker>
              <marker
                id="hiw-arrow-active"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#3E6DB3" />
              </marker>
            </defs>

            {edges.map((edge) => {
              const from = stepById.get(edge.from);
              const to = stepById.get(edge.to);
              if (!from || !to) return null;

              const isConnected =
                edge.from === selectedId || edge.to === selectedId;
              const d = buildEdgePath(from, to);

              return (
                <path
                  key={`${edge.from}->${edge.to}`}
                  d={d}
                  fill="none"
                  strokeWidth={isConnected ? 2.4 : 1.6}
                  stroke={isConnected ? "#3E6DB3" : "currentColor"}
                  className={
                    isConnected
                      ? "transition-all duration-200"
                      : "text-slate-300 dark:text-slate-700 transition-all duration-200"
                  }
                  markerEnd={
                    isConnected ? "url(#hiw-arrow-active)" : "url(#hiw-arrow)"
                  }
                />
              );
            })}
          </svg>

          {steps.map((step) => {
            const Icon = STEP_ICON_MAP[step.icon];
            const isSelected = step.id === selectedId;
            const leftPct = (step.position.x / VIEWBOX_WIDTH) * 100;
            const topPct = (step.position.y / VIEWBOX_HEIGHT) * 100;

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onSelect(step.id)}
                aria-pressed={isSelected}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  width: `${((NODE_HALF_W * 2) / VIEWBOX_WIDTH) * 100}%`,
                  height: `${((NODE_HALF_H * 2) / VIEWBOX_HEIGHT) * 100}%`,
                  transform: "translate(-50%, -50%)",
                }}
                className={`absolute px-3 py-2 rounded-sm border text-left transition-all duration-150 flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isSelected
                    ? "bg-accent text-white border-accent shadow-md scale-[1.03] z-20"
                    : "bg-surface text-ink border-border hover:border-accent hover:shadow-sm z-10"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`font-mono text-[10px] font-semibold ${
                      isSelected ? "text-white/90" : "text-accent-dark"
                    }`}
                  >
                    {step.stepCode}
                  </span>
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isSelected ? "text-white" : "text-muted"
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold leading-tight truncate">
                    {step.nodeTitle}
                  </div>
                  <div
                    className={`text-[10px] font-mono truncate ${
                      isSelected ? "text-white/80" : "text-muted"
                    }`}
                  >
                    {step.nodeTag}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Compact Connected Chain (< md) */}
      <div className="md:hidden space-y-1.5">
        {steps.map((step, idx) => {
          const Icon = STEP_ICON_MAP[step.icon];
          const isSelected = step.id === selectedId;

          return (
            <React.Fragment key={step.id}>
              <button
                type="button"
                onClick={() => onSelect(step.id)}
                aria-pressed={isSelected}
                className={`w-full px-3.5 py-2.5 rounded-sm border text-left transition-colors flex items-center justify-between gap-3 ${
                  isSelected
                    ? "bg-accent text-white border-accent"
                    : "bg-canvas text-ink border-border hover:border-accent"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`font-mono text-xs font-semibold shrink-0 ${
                      isSelected ? "text-white/90" : "text-accent-dark"
                    }`}
                  >
                    {step.stepCode}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">
                      {step.nodeTitle}
                    </div>
                    <div
                      className={`text-[11px] font-mono truncate ${
                        isSelected ? "text-white/80" : "text-muted"
                      }`}
                    >
                      {step.nodeTag}
                    </div>
                  </div>
                </div>
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isSelected ? "text-white" : "text-muted"
                  }`}
                />
              </button>

              {idx < steps.length - 1 && (
                <div className="flex justify-center py-0.5" aria-hidden="true">
                  <ArrowDown className="w-3.5 h-3.5 text-muted" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
