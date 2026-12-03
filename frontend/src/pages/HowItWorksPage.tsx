/** Public "How It Works" Page (/how-it-works) —
 * Interactive pipeline network and clean module-by-module guide.
 */

import React, { useMemo, useState } from "react";
import { PipelineNetwork } from "./how-it-works/PipelineNetwork";
import { StepDetailPanel } from "./how-it-works/StepDetailPanel";
import { PIPELINE_EDGES, PIPELINE_STEPS } from "./how-it-works/steps";

export const HowItWorksPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(PIPELINE_STEPS[0].id);

  const currentIndex = useMemo(() => {
    const idx = PIPELINE_STEPS.findIndex((s) => s.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [selectedId]);

  const activeStep = PIPELINE_STEPS[currentIndex];

  const handlePrev = () => {
    if (currentIndex > 0) {
      setSelectedId(PIPELINE_STEPS[currentIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (currentIndex < PIPELINE_STEPS.length - 1) {
      setSelectedId(PIPELINE_STEPS[currentIndex + 1].id);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      <header className="space-y-1.5 border-b border-border pb-4">
        <span className="text-xs font-mono uppercase tracking-wider text-accent-dark font-semibold">
          System Architecture
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
          How MiningFOMC Works
        </h1>
        <p className="text-sm sm:text-base text-muted max-w-2xl">
          Select any module in the pipeline below to inspect how historical FOMC
          documents flow from archival ingestion to topic classification.
        </p>
      </header>

      <PipelineNetwork
        steps={PIPELINE_STEPS}
        edges={PIPELINE_EDGES}
        selectedId={activeStep.id}
        onSelect={setSelectedId}
      />

      <StepDetailPanel
        step={activeStep}
        currentIndex={currentIndex}
        totalSteps={PIPELINE_STEPS.length}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </div>
  );
};
