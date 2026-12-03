import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from "lucide-react";
import { HOW_IT_WORKS_ASSETS } from "./assets";
import type { PipelineStepData } from "./types";

interface StepDetailPanelProps {
  step: PipelineStepData;
  currentIndex: number;
  totalSteps: number;
  onPrev: () => void;
  onNext: () => void;
}

export const StepDetailPanel: React.FC<StepDetailPanelProps> = ({
  step,
  currentIndex,
  totalSteps,
  onPrev,
  onNext,
}) => {
  const [visualVariant, setVisualVariant] = useState<"primary" | "secondary">(
    "primary"
  );
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);

  useEffect(() => {
    setVisualVariant("primary");
    setLightboxOpen(false);
  }, [step.id]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen]);

  const primarySrc = step.slotKey
    ? HOW_IT_WORKS_ASSETS[step.slotKey]
    : undefined;
  const secondarySrc = step.secondarySlotKey
    ? HOW_IT_WORKS_ASSETS[step.secondarySlotKey]
    : undefined;
  const activeSrc =
    visualVariant === "secondary" && secondarySrc ? secondarySrc : primarySrc;
  const hasImage = Boolean(activeSrc);

  return (
    <>
      <section className="panel overflow-hidden">
        {/* Module Header & Prev/Next Controls */}
        <div className="px-5 py-3.5 border-b border-border bg-canvas/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="mono-tag border-accent text-accent-dark bg-accent-soft shrink-0">
              {step.stageLabel} · STEP {step.stepCode}
            </span>
            <span className="text-xs font-mono text-muted truncate">
              {step.nodeTitle}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              disabled={currentIndex === 0}
              aria-label="Previous module"
              className="btn-secondary py-1 px-2.5 text-xs"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>
            <span className="font-mono text-xs text-muted px-1.5">
              {currentIndex + 1} / {totalSteps}
            </span>
            <button
              type="button"
              onClick={onNext}
              disabled={currentIndex === totalSteps - 1}
              aria-label="Next module"
              className="btn-secondary py-1 px-2.5 text-xs"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Clean Module Content */}
        <div
          className={`p-6 sm:p-8 grid grid-cols-1 gap-6 items-start ${
            hasImage ? "lg:grid-cols-12" : ""
          }`}
        >
          <div
            className={
              hasImage ? "lg:col-span-6 space-y-5" : "max-w-3xl space-y-5"
            }
          >
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-ink leading-snug">
                {step.title}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-muted leading-relaxed">
                {step.summary}
              </p>
            </div>

            <ul className="space-y-2.5">
              {step.highlights.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-ink/90 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="pt-1 flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono uppercase text-muted">
                Module Output:
              </span>
              <span className="mono-tag border-accent/40 text-accent-dark bg-accent-soft/60 inline-flex items-center gap-1">
                <ArrowRight className="w-3 h-3" />
                {step.outputLabel}
              </span>
            </div>
          </div>

          {hasImage && activeSrc && (
            <div className="lg:col-span-6 space-y-2.5">
              {secondarySrc && (
                <div className="inline-flex rounded-sm border border-border bg-canvas p-0.5">
                  <button
                    type="button"
                    onClick={() => setVisualVariant("primary")}
                    className={`px-2.5 py-1 text-xs font-mono rounded-sm transition-colors ${
                      visualVariant === "primary"
                        ? "bg-accent text-white font-semibold"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {step.primaryVisualLabel || "Primary View"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisualVariant("secondary")}
                    className={`px-2.5 py-1 text-xs font-mono rounded-sm transition-colors ${
                      visualVariant === "secondary"
                        ? "bg-accent text-white font-semibold"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {step.secondaryVisualLabel || "Secondary View"}
                  </button>
                </div>
              )}

              <figure className="relative group rounded-sm border border-border bg-white overflow-hidden">
                <img
                  src={activeSrc}
                  alt={step.visualTitle || step.title}
                  loading="lazy"
                  decoding="async"
                  onClick={() => setLightboxOpen(true)}
                  className="w-full h-auto max-h-[340px] object-contain p-2 cursor-zoom-in transition-transform duration-200 group-hover:scale-[1.01]"
                />
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  title="Expand figure"
                  aria-label="Expand figure"
                  className="absolute top-2.5 right-2.5 h-8 w-8 rounded-sm bg-slate-900/80 hover:bg-slate-900 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
                {step.visualCaption && (
                  <figcaption className="px-3.5 py-2 border-t border-border bg-surface text-xs text-muted">
                    {step.visualCaption}
                  </figcaption>
                )}
              </figure>
            </div>
          )}
        </div>
      </section>

      {/* Fullscreen Figure Lightbox */}
      {lightboxOpen && activeSrc && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-5xl w-full panel bg-surface overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="mono-tag border-accent text-accent-dark bg-accent-soft shrink-0">
                  STEP {step.stepCode}
                </span>
                <span className="text-sm font-semibold text-ink truncate">
                  {step.visualTitle || step.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close figure"
                className="h-8 w-8 inline-flex items-center justify-center text-muted hover:text-ink border border-border rounded-sm hover:border-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-white flex items-center justify-center max-h-[75vh] p-4 overflow-hidden">
              <img
                src={activeSrc}
                alt={step.visualTitle || step.title}
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>

            {step.visualCaption && (
              <div className="px-5 py-3 border-t border-border bg-surface text-xs sm:text-sm text-muted">
                {step.visualCaption}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
