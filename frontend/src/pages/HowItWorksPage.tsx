/** Public "How It Works" Scrollytelling Page (/how-it-works) —
 * Progressive scroll-driven narrative explaining the 1976–2020 MiningFOMC pipeline:
 *   1. Extraction, Load and Transform (ELT)
 *   2. Database (Tables, Schemas, DuckDB & Apache Parquet)
 *   3. Topic Classification (Manual Relevance -> Zero-Shot -> Taxonomy -> Mean-Centered Prototypes -> Cosine Extrapolation -> Full-DB Zero-Shot)
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Braces,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Database,
  GitBranch,
  HardDrive,
  Layers,
  Maximize2,
  Search,
  Sparkles,
  Table2,
  Workflow,
  X,
} from "lucide-react";
import {
  ConceptHover,
  LatexMath,
  VisualPlaceholder,
} from "../components/HowItWorksPrimitives";
import {
  CHUNKING_STRATEGIES,
  DATABASE_TABLES,
  PIPELINE_SNIPPETS,
  TAXONOMY_SPEC,
} from "../data/howItWorksData";

// Dynamically discover all visual assets placed in src/static/how-it-works/
const RAW_VISUAL_GLOB = import.meta.glob(
  "../static/how-it-works/*.{png,jpg,jpeg,webp,svg}",
  { eager: true, import: "default" }
) as Record<string, string>;

function buildAssetMap(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const [key, url] of Object.entries(RAW_VISUAL_GLOB)) {
    const filename = key.split("/").pop() || "";
    const stem = filename.replace(/\.[^.]+$/, "");
    if (stem) {
      map[stem] = url;
    }
  }
  return map;
}

const VISUAL_ASSETS = buildAssetMap();

type StageId = "elt" | "database" | "classification";

interface StageMeta {
  id: StageId;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  highlights: string[];
  firstStepIndex: number;
}

const STAGES: StageMeta[] = [
  {
    id: "elt",
    number: "01",
    title: "Extraction, Load and Transform (ELT)",
    shortTitle: "1. ELT",
    summary:
      "Automated harvesting across the 1976–2020 horizon from FRED and Federal Reserve archives, genre-specific structural parsing, and deterministic relational linking across speeches, participants, and meeting agendas.",
    highlights: [
      "Automated raw archival & SHA-256 deduplication",
      "Turn, district, slide & batch agenda parsing",
      "Participant fuzzy matching & monotone DP agenda links",
    ],
    firstStepIndex: 0,
  },
  {
    id: "database",
    number: "02",
    title: "Database",
    shortTitle: "2. Database",
    summary:
      "Self-contained, versioned analytical store organized into Hive-partitioned Apache Parquet tables (float32 + ZSTD) queried lazily out-of-core via DuckDB projection and predicate pushdown.",
    highlights: [
      "11 relationally linked Parquet tables (2.32M chunks)",
      "In-process DuckDB SQL pushdown & inverted token index",
      "Columnar ZSTD compression & native vector schemas",
    ],
    firstStepIndex: 4,
  },
  {
    id: "classification",
    number: "03",
    title: "Topic Classification",
    shortTitle: "3. Topic Classification",
    summary:
      "Six-step semantic workflow combining human relevance labeling, zero-shot NLI inference, a literature-grounded 13-macro / 25-subclass taxonomy, mean-centered BGE-M3 prototypes, cosine extrapolation, and a full-database zero-shot pass.",
    highlights: [
      "Supervised relevance filtering & zero-shot NLI",
      "13 macroclasses disaggregated into 25 subclasses",
      "Mean-centered prototypes + dual classification signals",
    ],
    firstStepIndex: 6,
  },
];

interface StepMeta {
  index: number;
  stepCode: string;
  stageId: StageId;
  stageBadge: string;
  title: string;
  slotKey: string;
  secondarySlotKey?: string;
  visualTitle: string;
  visualCaption: string;
  secondaryVisualLabel?: string;
  primaryVisualLabel?: string;
}

const STEPS: StepMeta[] = [
  {
    index: 0,
    stepCode: "01",
    stageId: "elt",
    stageBadge: "STAGE 01 · ELT",
    title: "Automated Download & Raw Archival Storage (1976–2020)",
    slotKey: "01-automated-download",
    visualTitle: "1976–2020 Automated Harvesting & Raw Storage",
    visualCaption:
      "Macroeconomic benchmarks from FRED and 18 FOMC document families are harvested automatically, deduplicated via SHA-256 digests, and stored by canonical ISO meeting date.",
  },
  {
    index: 1,
    stepCode: "02",
    stageId: "elt",
    stageBadge: "STAGE 01 · ELT",
    title: "Genre-Specific Structured Parsing",
    slotKey: "02-structured-parsing",
    visualTitle: "Predefined Structural Segmentation Pipeline",
    visualCaption:
      "Each archival document family is segmented using tailored structural rules—splitting transcripts into speaker interventions, staff books by Reserve District or section, slides into typed blocks, and agendas into numbered items.",
  },
  {
    index: 2,
    stepCode: "03",
    stageId: "elt",
    stageBadge: "STAGE 01 · ELT",
    title: "Origin of Speeches, Participants & Entity Matching",
    slotKey: "03-speeches-participants",
    visualTitle: "Speeches, Preamble Rosters & Board Member Matching",
    visualCaption:
      "Regional Reserve Bank speech compendia and dual-source transcript attendees (preamble + spoken turns) are normalized and fuzzy-matched against Federal Reserve Board Member records.",
  },
  {
    index: 3,
    stepCode: "04",
    stageId: "elt",
    stageBadge: "STAGE 01 · ELT",
    title: "Relational Linking to Meeting Agenda Items",
    slotKey: "04-agenda-linking",
    visualTitle: "IDF Coverage + Positional Prior + Monotone DP Alignment",
    visualCaption:
      "Every non-preamble transcript intervention is linked deterministically to its discussed FOMC agenda item across single- and two-day meetings.",
  },
  {
    index: 4,
    stepCode: "05",
    stageId: "database",
    stageBadge: "STAGE 02 · DATABASE",
    title: "Relational Database Tables & Typed Schemas",
    slotKey: "05-database-schemas",
    visualTitle: "Interactive Database Table & Schema Catalog",
    visualCaption:
      "Select any table below to inspect its analytical role, partitioning layout, storage footprint, and typed Arrow/Parquet attributes.",
  },
  {
    index: 5,
    stepCode: "06",
    stageId: "database",
    stageBadge: "STAGE 02 · DATABASE",
    title: "DuckDB Query Engine & Why Apache Parquet",
    slotKey: "06-parquet-duckdb",
    visualTitle: "Out-of-Core DuckDB + ZSTD Columnar Parquet Architecture",
    visualCaption:
      "Hive-partitioned Parquet storage paired with in-process DuckDB predicate and projection pushdown enables sub-second analytical queries without full-corpus memory loads.",
  },
  {
    index: 6,
    stepCode: "07",
    stageId: "classification",
    stageBadge: "STAGE 03 · CLASSIFICATION",
    title: "1. Manual Relevance Labeling & Supervised Filtering",
    slotKey: "07-relevance-distribution",
    visualTitle: "Predicted Relevance Probability Distribution P(relevant)",
    visualCaption:
      "Bimodal distribution of supervised relevance probabilities across FOMC interventions, separating procedural/social banter near 0 from substantive macroeconomic deliberation peaking near 1.0.",
  },
  {
    index: 7,
    stepCode: "08",
    stageId: "classification",
    stageBadge: "STAGE 03 · CLASSIFICATION",
    title: "2. High-Relevance Subset & Zero-Shot Classification",
    slotKey: "08-macro-distribution",
    visualTitle: "Zero-Shot Macroclass Distribution (P(relevant) > 0.99)",
    visualCaption:
      "Distribution of zero-shot entailment assignments across the 13 macroclasses on the high-relevance intervention subset, highlighting concentration in core policy categories.",
  },
  {
    index: 8,
    stepCode: "09",
    stageId: "classification",
    stageBadge: "STAGE 03 · CLASSIFICATION",
    title: "3. Literature-Grounded Taxonomy & Subclass Disaggregation",
    slotKey: "09-taxonomy-subclasses",
    secondarySlotKey: "09b-subclass-distribution",
    primaryVisualLabel: "Taxonomy Tree",
    secondaryVisualLabel: "Subclass Counts",
    visualTitle: "13 Macroclasses Disaggregated into 25 Granular Subclasses",
    visualCaption:
      "Heavily populated macroclasses branch into economically grounded subclasses to balance intervention counts per category and isolate specialized monetary-policy mechanisms.",
  },
  {
    index: 9,
    stepCode: "10",
    stageId: "classification",
    stageBadge: "STAGE 03 · CLASSIFICATION",
    title: "4. Prototype Construction & Global Mean Centering",
    slotKey: "10-prototype-similarity",
    visualTitle: "Pairwise Cosine Similarity Matrix of Mean-Centered Prototypes",
    visualCaption:
      "Subtracting the global embedding mean before L2 normalization eliminates background monetary-discourse anisotropy, revealing sharp semantic contrast across the 13 topic prototypes.",
  },
  {
    index: 10,
    stepCode: "11",
    stageId: "classification",
    stageBadge: "STAGE 03 · CLASSIFICATION",
    title: "5. Extrapolation via Chunking & Cosine Similarity (Similitud)",
    slotKey: "11-cosine-extrapolation",
    secondarySlotKey: "11b-speech-extrapolation",
    primaryVisualLabel: "Transcript Matrix",
    secondaryVisualLabel: "Regional Speech Matrix",
    visualTitle: "Corpus-Wide Chunk-by-Prototype Cosine Similarity Heatmaps",
    visualCaption:
      "Dot-product cosine similarity (similitud) projected across sequential speaker turns in an FOMC transcript and sentence-chunked regional Federal Reserve speeches.",
  },
  {
    index: 11,
    stepCode: "12",
    stageId: "classification",
    stageBadge: "STAGE 03 · CLASSIFICATION",
    title: "6. Full-Database Zero-Shot Pass (Dual Signal)",
    slotKey: "12-full-zeroshot-pass",
    visualTitle: "Dual-Signal Per-Chunk Classification Architecture",
    visualCaption:
      "Running zero-shot NLI across every deduplicated chunk in the database provides an independent entailment probability distribution alongside prototype cosine similarity.",
  },
];

export const HowItWorksPage: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [selectedTableId, setSelectedTableId] = useState<string>(DATABASE_TABLES[0].id);
  const [showAllSchemas, setShowAllSchemas] = useState<boolean>(false);
  const [visualVariant, setVisualVariant] = useState<"primary" | "secondary">("primary");
  const [showInteractiveTaxonomy, setShowInteractiveTaxonomy] = useState<boolean>(false);
  const [lightboxSrc, setLightboxSrc] = useState<{ src: string; title: string; caption: string } | null>(null);

  const stepRefs = useRef<(HTMLElement | null)[]>([]);

  // Reset secondary tab toggle when moving across steps
  useEffect(() => {
    setVisualVariant("primary");
  }, [activeStep]);

  // IntersectionObserver (Varun Vachhar scrollytelling pattern)
  useEffect(() => {
    const elements = stepRefs.current.filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          const rawIdx = visible[0].target.getAttribute("data-step-index");
          if (rawIdx !== null) {
            const parsed = Number(rawIdx);
            if (!Number.isNaN(parsed)) {
              setActiveStep(parsed);
            }
          }
        }
      },
      {
        root: null,
        rootMargin: "-28% 0px -52% 0px",
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  // Close lightbox on Escape
  useEffect(() => {
    if (!lightboxSrc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxSrc(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxSrc]);

  const scrollToStep = useCallback((idx: number) => {
    setActiveStep(idx);
    const el = stepRefs.current[idx];
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 132;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  }, []);

  const currentStepMeta = STEPS[activeStep] || STEPS[0];
  const currentStageId = currentStepMeta.stageId;

  const selectedTable = useMemo(
    () => DATABASE_TABLES.find((t) => t.id === selectedTableId) || DATABASE_TABLES[0],
    [selectedTableId]
  );

  // Render tailored visual content for a given step (used in desktop sticky pane & mobile inline cards)
  const renderStepVisualBody = (step: StepMeta, compact: boolean = false) => {
    const activeSlot =
      visualVariant === "secondary" && step.secondarySlotKey
        ? step.secondarySlotKey
        : step.slotKey;
    const discoveredImg = VISUAL_ASSETS[activeSlot];
    const hasSecondaryAsset = Boolean(
      step.secondarySlotKey && VISUAL_ASSETS[step.secondarySlotKey]
    );

    // Helper to render a discovered static image frame with click-to-zoom
    const renderImageFrame = (src: string) => (
      <div className="space-y-3">
        {hasSecondaryAsset && (
          <div className="flex flex-wrap items-center justify-between gap-2">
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

            {step.index === 8 && (
              <button
                type="button"
                onClick={() => setShowInteractiveTaxonomy((v) => !v)}
                className="btn-secondary py-1 px-2.5 text-xs font-mono"
              >
                <Layers className="w-3.5 h-3.5 text-accent" />
                {showInteractiveTaxonomy ? "Show Figure" : "Inspect Definitions"}
              </button>
            )}
          </div>
        )}

        {step.index === 8 && showInteractiveTaxonomy ? (
          <div className="max-h-[430px] overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {TAXONOMY_SPEC.map((cat, cIdx) => (
              <div
                key={cat.id}
                className="p-3 rounded-sm border border-border bg-canvas space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink">{cat.label}</span>
                  <span className="mono-tag text-[10px]">
                    #{String(cIdx + 1).padStart(2, "0")}
                  </span>
                </div>
                <p className="text-[11px] text-muted leading-relaxed">{cat.definition}</p>
                <p className="text-[10.5px] font-mono text-accent-dark leading-snug">
                  Literature: {cat.literatureRole}
                </p>
                {cat.subclasses.length > 0 && (
                  <div className="pt-1.5 border-t border-border flex flex-wrap gap-1">
                    {cat.subclasses.map((s) => (
                      <span key={s.id} className="mono-tag text-[10px]">
                        {s.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="relative group rounded-sm border border-border bg-white p-2.5 sm:p-3 flex items-center justify-center overflow-hidden">
            <img
              src={src}
              alt={step.visualTitle}
              loading="lazy"
              onClick={() =>
                setLightboxSrc({
                  src,
                  title: step.visualTitle,
                  caption: step.visualCaption,
                })
              }
              className="max-h-[400px] w-auto object-contain cursor-zoom-in transition-transform duration-200 group-hover:scale-[1.01]"
            />
            <button
              type="button"
              onClick={() =>
                setLightboxSrc({
                  src,
                  title: step.visualTitle,
                  caption: step.visualCaption,
                })
              }
              title="Expand figure"
              className="absolute top-2.5 right-2.5 h-8 w-8 rounded-sm bg-slate-900/80 hover:bg-slate-900 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );

    if (discoveredImg) {
      return (
        <div className="space-y-4">
          {renderImageFrame(discoveredImg)}

          {/* On Step 11, also display the compact cross-document chunking summary strip */}
          {step.index === 10 && !compact && (
            <div className="rounded-sm border border-border bg-canvas p-3 space-y-2">
              <div className="text-[10px] font-mono uppercase tracking-wider text-accent-dark font-semibold">
                Canonical Chunking &amp; Windowing Matrix Across Document Families
              </div>
              <div className="max-h-40 overflow-y-auto divide-y divide-border text-[11px]">
                {CHUNKING_STRATEGIES.map((rule) => (
                  <div
                    key={rule.family}
                    className="py-1.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 items-baseline"
                  >
                    <span className="sm:col-span-3 font-semibold text-ink">{rule.family}</span>
                    <span className="sm:col-span-5 text-muted leading-snug">
                      {rule.parseWindow}
                    </span>
                    <span className="sm:col-span-4 font-mono text-[10px] text-accent-dark sm:text-right">
                      {rule.canonicalUnit}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    // Structured visuals + swap-ready VisualPlaceholder when static asset is not yet added
    switch (step.index) {
      case 0:
        return (
          <VisualPlaceholder
            slotKey={step.slotKey}
            title="Raw Corpus & FRED Ingestion Diagram"
            subtitle="Visual placeholder — ready to swap with a custom diagram at any time."
            compact={compact}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-sm border border-border bg-surface space-y-1.5">
                <div className="text-[10px] font-mono uppercase text-accent font-semibold">
                  Source A · FRED
                </div>
                <div className="text-xs font-semibold text-ink">Macroeconomic Series</div>
                <p className="text-[11px] text-muted leading-relaxed">
                  Federal funds rate, CPI/Core PCE YoY, unemployment, Treasury yield curve, NFCI, VIX, and NBER recession indicators.
                </p>
              </div>
              <div className="p-3.5 rounded-sm border border-border bg-surface space-y-1.5">
                <div className="text-[10px] font-mono uppercase text-accent font-semibold">
                  Source B · Archival Schedules
                </div>
                <div className="text-xs font-semibold text-ink">18 Document Families</div>
                <p className="text-[11px] text-muted leading-relaxed">
                  507 scraped FOMC meetings (1976–2020): Transcripts, Agendas, Greenbooks/Tealbooks, Bluebooks, Beige Books, Minutes, Memos, SEP, Statements.
                </p>
              </div>
              <div className="p-3.5 rounded-sm border border-border bg-surface space-y-1.5">
                <div className="text-[10px] font-mono uppercase text-accent font-semibold">
                  Idempotent Raw Store
                </div>
                <div className="text-xs font-semibold text-ink">SHA-256 &amp; ISO Dates</div>
                <p className="text-[11px] text-muted leading-relaxed">
                  URL token rules route releases into canonical family folders keyed by ISO meeting date while skipping duplicate byte digests.
                </p>
              </div>
            </div>
          </VisualPlaceholder>
        );

      case 1:
        return (
          <VisualPlaceholder
            slotKey={step.slotKey}
            title="Genre-Aware Structural Parsing Flow"
            subtitle="Visual placeholder — ready to swap with a custom parsing illustration at any time."
            compact={compact}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 rounded-sm border border-border bg-surface space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">Transcripts &amp; Press Q&amp;A</span>
                  <span className="mono-tag text-[10px]">Speaker Turns</span>
                </div>
                <p className="text-[11px] text-muted leading-relaxed">
                  Honorific &amp; Chair markers isolate preambles and split deliberations into ordered interventions (500-word monologue cap under shared dialogue_id).
                </p>
              </div>
              <div className="p-3 rounded-sm border border-border bg-surface space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">Staff Books &amp; Minutes</span>
                  <span className="mono-tag text-[10px]">Districts &amp; Headings</span>
                </div>
                <p className="text-[11px] text-muted leading-relaxed">
                  Beige/Redbooks segment across the 12 Reserve Districts; Greenbooks, Bluebooks, and Minutes split by headings into 300–400 word windows (≥99% 5-gram coverage).
                </p>
              </div>
              <div className="p-3 rounded-sm border border-border bg-surface space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">Presentations &amp; Statements</span>
                  <span className="mono-tag text-[10px]">Typed Slide Blocks</span>
                </div>
                <p className="text-[11px] text-muted leading-relaxed">
                  Vector graphics and tables become normalized [FIG] and [TABLE] blocks alongside sentence chunks; policy statements split 1:1 by sentence.
                </p>
              </div>
              <div className="p-3 rounded-sm border border-border bg-surface space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">Meeting Agendas</span>
                  <span className="mono-tag text-[10px]">Batch JSON Schema</span>
                </div>
                <p className="text-[11px] text-muted leading-relaxed">
                  Repairs OCR numbering noise (e.g., &ldquo;L.&rdquo; → 4, &ldquo;I.&rdquo; → 1) into structured (id_agenda, sec_n, subsec_n) items and drops attachment headers.
                </p>
              </div>
            </div>
          </VisualPlaceholder>
        );

      case 2:
        return (
          <VisualPlaceholder
            slotKey={step.slotKey}
            title="Speeches, Attendance Preambles & Entity Resolution"
            subtitle="Visual placeholder — ready to swap with an entity-relationship diagram at any time."
            compact={compact}
          >
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-sm border border-border bg-surface space-y-1">
                  <div className="text-[10px] font-mono uppercase text-accent font-semibold">
                    Regional Speeches Origin
                  </div>
                  <div className="text-xs font-semibold text-ink">
                    Reserve Bank Compendia (1985–2019)
                  </div>
                  <p className="text-[11px] text-muted leading-relaxed">
                    2,250 regional speeches harmonized across heterogeneous headers, Excel serial dates, and speaker metadata into 268,158 sentence records.
                  </p>
                </div>
                <div className="p-3 rounded-sm border border-border bg-surface space-y-1">
                  <div className="text-[10px] font-mono uppercase text-accent font-semibold">
                    Dual-Source Participants Origin
                  </div>
                  <div className="text-xs font-semibold text-ink">
                    Transcript Preambles + Turn Markers
                  </div>
                  <p className="text-[11px] text-muted leading-relaxed">
                    Extracts Committee members and non-speaking staff from attendance headers, rescuing preamble-less conference calls via exact term-roster matching.
                  </p>
                </div>
              </div>
              <div className="p-3 rounded-sm border border-accent/35 bg-accent-soft/40 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink">
                    Two-Stage Participant Matching Pipeline
                  </span>
                  <span className="mono-tag border-accent text-accent-dark bg-surface text-[10px]">
                    Score ≥ 85 / 100
                  </span>
                </div>
                <p className="text-[11px] text-muted leading-relaxed">
                  <strong>1. Intra-meeting canonicalization:</strong> Collapses OCR typos (edit distance ≤ 2, 10× frequency dominance) keyed by honorific + surname.{" "}
                  <strong>2. Ground-truth Board linkage:</strong> Gender-compatible sequence matching links unique individuals to <code>participant_id</code> and annual participation counts.
                </p>
              </div>
            </div>
          </VisualPlaceholder>
        );

      case 3:
        return (
          <VisualPlaceholder
            slotKey={step.slotKey}
            title="Monotone Agenda-to-Intervention Alignment"
            subtitle="Visual placeholder — ready to swap with a dynamic-programming alignment figure at any time."
            compact={compact}
          >
            <div className="space-y-2.5">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-sm border border-border bg-surface">
                  <div className="text-base sm:text-lg font-mono font-semibold text-ink">366</div>
                  <div className="text-[10px] font-mono uppercase text-muted">Matched Meetings</div>
                </div>
                <div className="p-2.5 rounded-sm border border-border bg-surface">
                  <div className="text-base sm:text-lg font-mono font-semibold text-ink">141,617</div>
                  <div className="text-[10px] font-mono uppercase text-muted">Linked Turns</div>
                </div>
                <div className="p-2.5 rounded-sm border border-border bg-surface">
                  <div className="text-base sm:text-lg font-mono font-semibold text-ink">±1–2d</div>
                  <div className="text-[10px] font-mono uppercase text-muted">2-Day Offset</div>
                </div>
              </div>
              <div className="p-3 rounded-sm border border-border bg-surface space-y-2">
                <div className="text-[10px] font-mono uppercase text-accent-dark font-semibold">
                  Deterministic Monotone Path Example
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                  <div className="p-2 rounded-sm bg-canvas border border-border">
                    <span className="font-mono text-[10px] text-accent">Turns #001–#018</span>
                    <div className="font-semibold text-ink mt-0.5">Item 1 · Minutes &amp; Swap Ops</div>
                  </div>
                  <div className="p-2 rounded-sm bg-canvas border border-border">
                    <span className="font-mono text-[10px] text-accent">Turns #019–#142</span>
                    <div className="font-semibold text-ink mt-0.5">Item 3 · Economic Situation</div>
                  </div>
                  <div className="p-2 rounded-sm bg-canvas border border-border">
                    <span className="font-mono text-[10px] text-accent">Turns #143–#238</span>
                    <div className="font-semibold text-ink mt-0.5">Item 4 · Domestic Policy Directive</div>
                  </div>
                </div>
              </div>
            </div>
          </VisualPlaceholder>
        );

      case 4:
        return (
          <div className="space-y-3">
            {/* Interactive Table Picker */}
            <div className="flex flex-wrap gap-1.5">
              {DATABASE_TABLES.map((tbl) => {
                const isSelected = tbl.id === selectedTable.id;
                return (
                  <button
                    key={tbl.id}
                    type="button"
                    onClick={() => setSelectedTableId(tbl.id)}
                    className={`px-2.5 py-1 rounded-sm text-[11px] font-mono border transition-colors ${
                      isSelected
                        ? "bg-[#3E6DB3] text-white border-[#3E6DB3] font-semibold"
                        : "bg-canvas text-ink border-border hover:border-accent"
                    }`}
                  >
                    {tbl.name}
                  </button>
                );
              })}
            </div>

            {/* Selected Table Schema Card */}
            <div className="rounded-sm border border-border bg-canvas p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-border">
                <div>
                  <div className="flex items-center gap-2">
                    <Table2 className="w-4 h-4 text-accent shrink-0" />
                    <h4 className="text-sm font-mono font-semibold text-ink">
                      {selectedTable.name}
                    </h4>
                    <span className="mono-tag text-[10px]">{selectedTable.category}</span>
                  </div>
                  <p className="text-xs text-muted leading-relaxed mt-1">
                    {selectedTable.description}
                  </p>
                </div>
                <div className="text-right font-mono text-[10px] text-muted space-y-0.5">
                  <div>Layout: {selectedTable.partitioning}</div>
                  <div className="text-accent-dark font-semibold">{selectedTable.footprint}</div>
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-border text-[10px] font-mono uppercase text-muted">
                      <th className="py-1.5 pr-3">Attribute</th>
                      <th className="py-1.5 pr-3">Arrow / Parquet Type</th>
                      <th className="py-1.5">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {selectedTable.columns.map((col) => (
                      <tr key={col.name}>
                        <td className="py-1.5 pr-3 font-mono font-medium text-ink whitespace-nowrap">
                          {col.name}
                          {col.isKey && (
                            <span className="ml-1.5 px-1 py-0.2 text-[9px] rounded-sm bg-accent-soft text-accent-dark border border-accent/30">
                              KEY
                            </span>
                          )}
                        </td>
                        <td className="py-1.5 pr-3 font-mono text-[11px] text-accent-dark whitespace-nowrap">
                          {col.dtype}
                        </td>
                        <td className="py-1.5 text-muted leading-snug">{col.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <VisualPlaceholder
              slotKey={step.slotKey}
              title="Optional Relational Schema Diagram Slot"
              subtitle="Interactive catalog active above — add an ER diagram asset to display alongside or replace."
              compact
            />
          </div>
        );

      case 5:
        return (
          <VisualPlaceholder
            slotKey={step.slotKey}
            title="DuckDB + Apache Parquet Storage Engine Diagram"
            subtitle="Visual placeholder — ready to swap with a custom storage benchmark figure at any time."
            compact={compact}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-sm border border-border bg-surface space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <Cpu className="w-3.5 h-3.5 text-accent" />
                  DuckDB Out-of-Core Pushdown
                </div>
                <p className="text-[11px] text-muted leading-relaxed">
                  Executes vectorized SQL directly over Hive-pruned Parquet partitions with bounded memory and multi-threaded execution—never materializing full tables in RAM.
                </p>
              </div>
              <div className="p-3.5 rounded-sm border border-border bg-surface space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <HardDrive className="w-3.5 h-3.5 text-accent" />
                  Columnar Projection &amp; ZSTD
                </div>
                <p className="text-[11px] text-muted leading-relaxed">
                  Metadata scans skip heavy <code>text_content</code> byte pages; Zstandard level-9 compression packs 2,318,062 chunks and ML matrices into 290.99 MB.
                </p>
              </div>
              <div className="p-3.5 rounded-sm border border-border bg-surface space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <Layers className="w-3.5 h-3.5 text-accent" />
                  Native FixedSizeList Vectors
                </div>
                <p className="text-[11px] text-muted leading-relaxed">
                  Embeddings (1024-d) and prototype similarities (13-d) are stored as zero-copy Arrow <code>FixedSizeList&lt;float32&gt;</code> columns with embedded label metadata.
                </p>
              </div>
              <div className="p-3.5 rounded-sm border border-border bg-surface space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <GitBranch className="w-3.5 h-3.5 text-accent" />
                  Immutable Versioned Snapshots
                </div>
                <p className="text-[11px] text-muted leading-relaxed">
                  SHA-256 manifest fingerprints and atomic temp-replace writes guarantee corruption-free builds and live database version switching.
                </p>
              </div>
            </div>
          </VisualPlaceholder>
        );

      case 11:
      default:
        return (
          <VisualPlaceholder
            slotKey={step.slotKey}
            title="Full-Corpus Dual Classification Signal Diagram"
            subtitle="Visual placeholder — ready to swap with an agreement or comparison plot at any time."
            compact={compact}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-sm border border-border bg-surface space-y-2">
                <span className="mono-tag border-accent text-accent-dark bg-accent-soft text-[10px]">
                  SIGNAL 01 · GEOMETRIC SIMILARITY
                </span>
                <div className="text-xs font-semibold text-ink">
                  Mean-Centered Prototype Cosine (BGE-M3)
                </div>
                <p className="text-[11px] text-muted leading-relaxed">
                  Continuous dense dot-product scores across 13 centered prototypes—capturing subtle semantic proximity, graded topic co-movement, and online temperature scaling.
                </p>
              </div>
              <div className="p-3.5 rounded-sm border border-border bg-surface space-y-2">
                <span className="mono-tag border-accent text-accent-dark bg-accent-soft text-[10px]">
                  SIGNAL 02 · NLI ENTAILMENT
                </span>
                <div className="text-xs font-semibold text-ink">
                  Full-Database Zero-Shot Pass (BART-Large-MNLI)
                </div>
                <p className="text-[11px] text-muted leading-relaxed">
                  Direct natural-language-inference probabilities evaluated across every deduplicated chunk for all 13 macroclasses and 25 subclasses—independent of transcript-only prototypes.
                </p>
              </div>
            </div>
          </VisualPlaceholder>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-20">
      {/* =====================================================================
          1. Editorial Hero & High-Level 3-Stage Pipeline Overview
         ===================================================================== */}
      <section className="panel p-6 sm:p-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-border pb-7">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mono-tag border-accent text-accent-dark bg-accent-soft">
                <Workflow className="w-3 h-3 mr-1.5" />
                METHODOLOGY &amp; ARCHITECTURE
              </span>
              <span className="mono-tag">1976 — 2020 HORIZON</span>
              <span className="mono-tag">INTERACTIVE SCROLLYTELLING</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-ink leading-[1.08]">
              How MiningFOMC Works
            </h1>

            <p className="text-sm sm:text-base text-muted leading-relaxed">
              An end-to-end walkthrough of how four decades of Federal Open Market Committee
              records are harvested, structured into an out-of-core analytical database, and
              mapped onto a macroeconomic topic taxonomy.
            </p>
          </div>

          {/* Interactive Hover Legend Box */}
          <div className="shrink-0 max-w-sm rounded-sm border border-accent/35 bg-accent-soft/45 px-4 py-3 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-accent-dark">
              <Braces className="w-3.5 h-3.5 text-accent shrink-0" />
              Interactive Pipeline Excerpts
            </div>
            <p className="text-xs text-muted leading-relaxed">
              Hover or focus any highlighted{" "}
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm border border-accent/40 bg-surface text-ink font-medium text-[11px] border-b-2 border-b-accent">
                pipeline concept
                <Braces className="w-2.5 h-2.5 text-accent" />
              </span>{" "}
              as you scroll to inspect the underlying implementation excerpt.
            </p>
          </div>
        </div>

        {/* High-Level 3-Stage Pipeline Overview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-accent-dark font-semibold">
              High-Level Pipeline Overview · Three Core Stages
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-xs font-mono text-muted">
              Click any stage to jump
              <ArrowDown className="w-3.5 h-3.5 text-accent" />
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 relative">
            {STAGES.map((stage, sIdx) => {
              const isCurrent = currentStageId === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => scrollToStep(stage.firstStepIndex)}
                  className={`text-left rounded-sm border p-5 transition-all flex flex-col justify-between group ${
                    isCurrent
                      ? "border-accent bg-accent-soft/35 shadow-sm"
                      : "border-border bg-canvas hover:border-accent/70 hover:bg-surface"
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="mono-tag border-accent/50 text-accent-dark bg-surface font-semibold">
                        STAGE {stage.number}
                      </span>
                      {sIdx < STAGES.length - 1 ? (
                        <ArrowRight className="w-4 h-4 text-muted hidden lg:block group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-accent hidden lg:block" />
                      )}
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-ink group-hover:text-accent-dark transition-colors">
                      {stage.title}
                    </h2>

                    <p className="text-xs sm:text-[13px] text-muted leading-relaxed">
                      {stage.summary}
                    </p>
                  </div>

                  <ul className="mt-4 pt-3 border-t border-border space-y-1">
                    {stage.highlights.map((item) => (
                      <li
                        key={item}
                        className="text-[11px] font-mono text-ink/85 flex items-center gap-1.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                        <span className="truncate">{item}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. Sticky Stage & Step Progress Rail
         ===================================================================== */}
      <div
        style={{ top: "64px" }}
        className="sticky z-20 panel bg-surface/95 backdrop-blur px-4 py-2.5 shadow-sm flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto">
          {STAGES.map((st) => {
            const active = currentStageId === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => scrollToStep(st.firstStepIndex)}
                className={`px-2.5 py-1 rounded-sm text-xs font-mono transition-colors shrink-0 ${
                  active
                    ? "bg-[#3E6DB3] text-white font-semibold"
                    : "bg-canvas text-muted hover:text-ink border border-border"
                }`}
              >
                {st.shortTitle}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1">
            {STEPS.map((st) => {
              const isAct = st.index === activeStep;
              return (
                <button
                  key={st.stepCode}
                  type="button"
                  onClick={() => scrollToStep(st.index)}
                  title={`Step ${st.stepCode}: ${st.title}`}
                  aria-label={`Jump to Step ${st.stepCode}`}
                  className={`h-2 rounded-full transition-all ${
                    isAct
                      ? "w-6 bg-accent"
                      : st.index < activeStep
                      ? "w-2 bg-accent/50 hover:bg-accent"
                      : "w-2 bg-border hover:bg-muted"
                  }`}
                />
              );
            })}
          </div>
          <span className="mono-tag text-[10px]">
            STEP {currentStepMeta.stepCode} / {String(STEPS.length).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* =====================================================================
          3. Two-Column Scrollytelling Workspace
             Left: Progressive Narrative Steps | Right: Sticky Visual Stage
         ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Progressive Narrative Stream */}
        <div className="lg:col-span-5 space-y-12">
          {/* ---------------- STAGE 1 HEADER ---------------- */}
          <div className="pt-2 border-b border-border pb-3">
            <span className="text-xs font-mono uppercase tracking-wider text-accent font-semibold">
              Stage 01
            </span>
            <h2 className="text-2xl font-bold text-ink mt-0.5">
              Extraction, Load and Transform (ELT)
            </h2>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Collecting, parsing, and relationally linking the 1976–2020 Federal Reserve record.
            </p>
          </div>

          {/* STEP 01 */}
          <article
            ref={(el) => {
              stepRefs.current[0] = el;
            }}
            data-step-index={0}
            onClick={() => setActiveStep(0)}
            className={`panel p-6 transition-all duration-300 border-l-4 scroll-mt-36 ${
              activeStep === 0
                ? "border-l-accent shadow-md opacity-100"
                : "border-l-transparent opacity-65 hover:opacity-95"
            }`}
          >
            <div className="text-[11px] font-mono uppercase text-accent-dark font-semibold">
              {STEPS[0].stageBadge} · STEP 01
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-ink">{STEPS[0].title}</h3>
            <div className="mt-3 space-y-3 text-sm text-muted leading-relaxed">
              <p>
                Data spanning the <strong>1976–2020</strong> policy era is collected automatically
                across{" "}
                <ConceptHover
                  conceptTitle="FRED Macroeconomic Benchmark Retrieval"
                  snippet={PIPELINE_SNIPPETS.fredSeries}
                >
                  FRED macroeconomic series
                </ConceptHover>{" "}
                and historical Federal Open Market Committee schedules covering 18 distinct
                document families—including verbatim transcripts, meeting agendas, staff
                Greenbooks/Tealbooks, Bluebooks, Redbooks, Beige Books, minutes, policy
                statements, press conferences, memos, and presentations.
              </p>
              <p>
                Every discovered document is routed into an immutable raw storage hierarchy using{" "}
                <ConceptHover
                  conceptTitle="URL & Filename Family Classification"
                  snippet={PIPELINE_SNIPPETS.rawDownloadClassification}
                >
                  deterministic URL signature rules
                </ConceptHover>{" "}
                without relying on external catalogs. Redundant HTML mirrors and archive bundles
                are skipped automatically, while{" "}
                <ConceptHover
                  conceptTitle="SHA-256 Digest & ISO Meeting Date Extraction"
                  snippet={PIPELINE_SNIPPETS.sha256AndDateExtraction}
                >
                  SHA-256 content hashing and ISO date resolution
                </ConceptHover>{" "}
                guarantee global deduplication and reproducible raw snapshots.
              </p>
            </div>
            <div className="mt-5 lg:hidden">{renderStepVisualBody(STEPS[0], true)}</div>
          </article>

          {/* STEP 02 */}
          <article
            ref={(el) => {
              stepRefs.current[1] = el;
            }}
            data-step-index={1}
            onClick={() => setActiveStep(1)}
            className={`panel p-6 transition-all duration-300 border-l-4 scroll-mt-36 ${
              activeStep === 1
                ? "border-l-accent shadow-md opacity-100"
                : "border-l-transparent opacity-65 hover:opacity-95"
            }`}
          >
            <div className="text-[11px] font-mono uppercase text-accent-dark font-semibold">
              {STEPS[1].stageBadge} · STEP 02
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-ink">{STEPS[1].title}</h3>
            <div className="mt-3 space-y-3 text-sm text-muted leading-relaxed">
              <p>
                Rather than applying uniform character splitting, each document genre is parsed
                through predefined structural patterns tailored to its editorial layout:
              </p>
              <ul className="space-y-2 list-disc pl-4">
                <li>
                  <strong>Transcripts &amp; Press Conferences:</strong> Segmented into{" "}
                  <ConceptHover
                    conceptTitle="Speaker Intervention Turn Segmentation"
                    snippet={PIPELINE_SNIPPETS.speakerTurnParsing}
                  >
                    individual speaker interventions
                  </ConceptHover>{" "}
                  by matching formal title and surname markers, isolating opening attendance
                  preambles while sub-splitting extended monologues under a shared turn ID.
                </li>
                <li>
                  <strong>Staff Books, Minutes &amp; Memos:</strong> Beige Books and Redbooks
                  divide along the twelve Federal Reserve Districts; Greenbooks, Bluebooks,
                  minutes, and memos segment by detected headings and paragraph windows, audited
                  by{" "}
                  <ConceptHover
                    conceptTitle="5-Gram Lossless Source Coverage Verification"
                    snippet={PIPELINE_SNIPPETS.coverageVerification}
                  >
                    5-gram lossless coverage checks
                  </ConceptHover>{" "}
                  exceeding 99%.
                </li>
                <li>
                  <strong>Presentations &amp; Meeting Agendas:</strong> Slide decks separate
                  visual figures and tables (<code>[FIG]</code>, <code>[TABLE]</code>) from
                  sentence text, while historical agendas undergo structured batch parsing to
                  correct OCR numbering distortions into clean numbered points and sub-items.
                </li>
              </ul>
            </div>
            <div className="mt-5 lg:hidden">{renderStepVisualBody(STEPS[1], true)}</div>
          </article>

          {/* STEP 03 */}
          <article
            ref={(el) => {
              stepRefs.current[2] = el;
            }}
            data-step-index={2}
            onClick={() => setActiveStep(2)}
            className={`panel p-6 transition-all duration-300 border-l-4 scroll-mt-36 ${
              activeStep === 2
                ? "border-l-accent shadow-md opacity-100"
                : "border-l-transparent opacity-65 hover:opacity-95"
            }`}
          >
            <div className="text-[11px] font-mono uppercase text-accent-dark font-semibold">
              {STEPS[2].stageBadge} · STEP 03
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-ink">{STEPS[2].title}</h3>
            <div className="mt-3 space-y-3 text-sm text-muted leading-relaxed">
              <p>
                Parsed records are consolidated into relational tables linking spoken turns,
                regional speeches, and verified biographical profiles:
              </p>
              <ul className="space-y-2 list-disc pl-4">
                <li>
                  <strong>Where Speeches Originate:</strong> Assembled from{" "}
                  <ConceptHover
                    conceptTitle="Regional Reserve Bank Speech Harmonization"
                    snippet={PIPELINE_SNIPPETS.speechesNormalization}
                  >
                    regional Federal Reserve Bank compendia
                  </ConceptHover>{" "}
                  (1985–2019), harmonizing heterogeneous column schemas, speaker names, gender
                  fields, and multi-format dates before indexing into sentence-level rows.
                </li>
                <li>
                  <strong>Where Participants Originate:</strong> Extracted jointly from{" "}
                  <ConceptHover
                    conceptTitle="Transcript Preamble & Honorific Extraction"
                    snippet={PIPELINE_SNIPPETS.preambleAttendeeExtraction}
                  >
                    transcript attendance preambles and turn markers
                  </ConceptHover>
                  . Non-speaking staff are captured from the preamble, while preamble-less
                  conference calls rescue Committee members via exact date-bounded roster lookups.
                </li>
                <li>
                  <strong>How Participant Matching Works:</strong> OCR surname typos within edit
                  distance ≤ 2 collapse onto canonical spellings per meeting (keyed by honorific +
                  surname so distinct individuals sharing a surname stay separate). Unique
                  attendees are then{" "}
                  <ConceptHover
                    conceptTitle="Board Member Fuzzy Sequence Matching"
                    snippet={PIPELINE_SNIPPETS.participantFuzzyMatching}
                  >
                    fuzzy-matched against Board Member records
                  </ConceptHover>{" "}
                  (requiring gender compatibility and sequence similarity ≥ 85/100) to populate{" "}
                  <code>participant_id</code> and annual participation tables.
                </li>
              </ul>
            </div>
            <div className="mt-5 lg:hidden">{renderStepVisualBody(STEPS[2], true)}</div>
          </article>

          {/* STEP 04 */}
          <article
            ref={(el) => {
              stepRefs.current[3] = el;
            }}
            data-step-index={3}
            onClick={() => setActiveStep(3)}
            className={`panel p-6 transition-all duration-300 border-l-4 scroll-mt-36 ${
              activeStep === 3
                ? "border-l-accent shadow-md opacity-100"
                : "border-l-transparent opacity-65 hover:opacity-95"
            }`}
          >
            <div className="text-[11px] font-mono uppercase text-accent-dark font-semibold">
              {STEPS[3].stageBadge} · STEP 04
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-ink">{STEPS[3].title}</h3>
            <div className="mt-3 space-y-3 text-sm text-muted leading-relaxed">
              <p>
                To identify which agenda item each transcript intervention addresses, meeting
                agendas are matched to transcripts with a ±1–2 day window to accommodate two-day
                FOMC sessions. For utterance <LatexMath math="i \in \{0,\dots,N-1\}" /> and agenda
                point <LatexMath math="j \in \{0,\dots,M-1\}" />, a composite alignment score
                combines IDF-weighted token coverage (80%) with a Gaussian relative-position prior
                (20%, <LatexMath math="\sigma = 0.35" />):
              </p>
              <LatexMath
                display
                math="\text{score}(i, j) = 0.8\,\text{sim}_{\text{IDF}}(i, j) + 0.2\,\exp\!\left(-\frac{1}{2}\left(\frac{\frac{i}{N-1} - \frac{j}{M-1}}{\sigma}\right)^{\!2}\right)"
              />
              <p>
                Because FOMC meetings progress sequentially through the agenda,{" "}
                <ConceptHover
                  conceptTitle="Monotone Dynamic-Programming Agenda Alignment"
                  snippet={PIPELINE_SNIPPETS.agendaDynamicProgramming}
                >
                  monotone dynamic programming
                </ConceptHover>{" "}
                finds the globally optimal non-decreasing sequence of agenda points, stamping
                141,617 speaker turns across 366 meetings with their canonical{" "}
                <code>Item N</code> link:
              </p>
              <LatexMath
                display
                math="D(i, j) = \text{score}(i, j) + \max_{j' \le j} D(i-1, j')"
              />
            </div>
            <div className="mt-5 lg:hidden">{renderStepVisualBody(STEPS[3], true)}</div>
          </article>

          {/* ---------------- STAGE 2 HEADER ---------------- */}
          <div className="pt-6 border-b border-border pb-3">
            <span className="text-xs font-mono uppercase tracking-wider text-accent font-semibold">
              Stage 02
            </span>
            <h2 className="text-2xl font-bold text-ink mt-0.5">Database</h2>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Typed relational tables, out-of-core DuckDB execution, and ZSTD Apache Parquet design.
            </p>
          </div>

          {/* STEP 05 */}
          <article
            ref={(el) => {
              stepRefs.current[4] = el;
            }}
            data-step-index={4}
            onClick={() => setActiveStep(4)}
            className={`panel p-6 transition-all duration-300 border-l-4 scroll-mt-36 ${
              activeStep === 4
                ? "border-l-accent shadow-md opacity-100"
                : "border-l-transparent opacity-65 hover:opacity-95"
            }`}
          >
            <div className="text-[11px] font-mono uppercase text-accent-dark font-semibold">
              {STEPS[4].stageBadge} · STEP 05
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-ink">{STEPS[4].title}</h3>
            <div className="mt-3 space-y-3 text-sm text-muted leading-relaxed">
              <p>
                All upstream text, entity rosters, embeddings, similarities, and classification
                probabilities compile into a versioned, fingerprinted database containing{" "}
                <strong>2,318,062 indexed chunks</strong> across 11 specialized tables (290.99 MB
                total).
              </p>
              <p>
                Every table shares normalized keys—primarily <code>chunk_id</code>,{" "}
                <code>meeting_date</code>, <code>participant_id</code>, and{" "}
                <code>id_agenda</code>—enabling 1:1 joins across text metadata, agenda provenance,
                speaker demographics, cosine similarity vectors, relevance scores, and zero-shot
                probability distributions.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowAllSchemas((v) => !v);
                  }}
                  className="btn-secondary text-xs py-1.5 px-3"
                >
                  <Database className="w-3.5 h-3.5 text-accent" />
                  {showAllSchemas
                    ? "Collapse Full All-Table Schema Reference"
                    : "Expand All 11 Table Schemas Below"}
                  {showAllSchemas ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
            <div className="mt-5 lg:hidden">{renderStepVisualBody(STEPS[4], true)}</div>
          </article>

          {/* STEP 06 */}
          <article
            ref={(el) => {
              stepRefs.current[5] = el;
            }}
            data-step-index={5}
            onClick={() => setActiveStep(5)}
            className={`panel p-6 transition-all duration-300 border-l-4 scroll-mt-36 ${
              activeStep === 5
                ? "border-l-accent shadow-md opacity-100"
                : "border-l-transparent opacity-65 hover:opacity-95"
            }`}
          >
            <div className="text-[11px] font-mono uppercase text-accent-dark font-semibold">
              {STEPS[5].stageBadge} · STEP 06
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-ink">{STEPS[5].title}</h3>
            <div className="mt-3 space-y-3 text-sm text-muted leading-relaxed">
              <p>
                Analytical queries are executed by an{" "}
                <ConceptHover
                  conceptTitle="DuckDB Out-of-Core Parquet Query Engine"
                  snippet={PIPELINE_SNIPPETS.duckdbPushdownEngine}
                >
                  in-process DuckDB query engine
                </ConceptHover>{" "}
                (with PyArrow Dataset pushdown fallback and an inverted Parquet token index),
                evaluating filters lazily on disk under strict memory caps rather than loading
                datasets into memory.
              </p>
              <p className="font-medium text-ink">Why Apache Parquet Was Chosen:</p>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>
                  <strong>Columnar Projection Pushdown:</strong> Queries read only the required
                  columns—scanning <code>chunk_id</code> and <code>speaker</code> without touching
                  heavy <code>text_content</code> pages.
                </li>
                <li>
                  <strong>High-Ratio ZSTD Compression:</strong> Columnar dictionary encoding plus
                  level-9 Zstandard compression and <code>float32</code> casting shrink millions
                  of rows and dense score matrices into under 300 MB.
                </li>
                <li>
                  <strong>Predicate Pushdown &amp; Hive Pruning:</strong>{" "}
                  <code>doc_type=*/year=*</code> directory layouts and row-group min/max metadata
                  skip non-matching decades before decompression.
                </li>
                <li>
                  <strong>Strict Schema &amp; Vector Preservation:</strong>{" "}
                  <ConceptHover
                    conceptTitle="Arrow FixedSizeList & ZSTD Parquet Storage"
                    snippet={PIPELINE_SNIPPETS.parquetArrowSerialization}
                  >
                    Native Arrow FixedSizeList types
                  </ConceptHover>{" "}
                  preserve exact <code>int16</code>, <code>float32</code>, and fixed-width vector
                  layouts with zero text-serialization overhead.
                </li>
              </ul>
            </div>
            <div className="mt-5 lg:hidden">{renderStepVisualBody(STEPS[5], true)}</div>
          </article>

          {/* ---------------- STAGE 3 HEADER ---------------- */}
          <div className="pt-6 border-b border-border pb-3">
            <span className="text-xs font-mono uppercase tracking-wider text-accent font-semibold">
              Stage 03
            </span>
            <h2 className="text-2xl font-bold text-ink mt-0.5">Topic Classification</h2>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              From manual relevance annotations and zero-shot NLI to mean-centered prototypes and
              full-corpus dual classification.
            </p>
          </div>

          {/* STEP 07 */}
          <article
            ref={(el) => {
              stepRefs.current[6] = el;
            }}
            data-step-index={6}
            onClick={() => setActiveStep(6)}
            className={`panel p-6 transition-all duration-300 border-l-4 scroll-mt-36 ${
              activeStep === 6
                ? "border-l-accent shadow-md opacity-100"
                : "border-l-transparent opacity-65 hover:opacity-95"
            }`}
          >
            <div className="text-[11px] font-mono uppercase text-accent-dark font-semibold">
              {STEPS[6].stageBadge} · STEP 07
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-ink">{STEPS[6].title}</h3>
            <div className="mt-3 space-y-3 text-sm text-muted leading-relaxed">
              <p>
                Verbatim FOMC meetings interleave substantive economic debate with parliamentary
                motions, roll-call votes, acknowledgments, and social small talk. To prevent
                non-policy turns from distorting downstream topic models, a stratified sample of{" "}
                <strong>1,492 interventions</strong> across ~195 meetings was first{" "}
                <strong>labeled manually</strong> as <em>relevant</em> (909) or{" "}
                <em>irrelevant</em> (583).
              </p>
              <p>
                Using these human annotations,{" "}
                <ConceptHover
                  conceptTitle="Supervised Relevance Feature Construction"
                  snippet={PIPELINE_SNIPPETS.relevanceClassifier}
                >
                  supervised relevance classifiers
                </ConceptHover>{" "}
                (L2-regularized Logistic Regression, Random Forest, and Linear SVM) were evaluated
                across 50 stratified splits combining 1024-d BGE-M3 embeddings with discriminative
                lexical vocabulary features (median <LatexMath math="F_1 \approx 0.925" />),
                producing calibrated <LatexMath math="P(\text{relevant}) \in [0, 1]" /> scores.
              </p>
            </div>
            <div className="mt-5 lg:hidden">{renderStepVisualBody(STEPS[6], true)}</div>
          </article>

          {/* STEP 08 */}
          <article
            ref={(el) => {
              stepRefs.current[7] = el;
            }}
            data-step-index={7}
            onClick={() => setActiveStep(7)}
            className={`panel p-6 transition-all duration-300 border-l-4 scroll-mt-36 ${
              activeStep === 7
                ? "border-l-accent shadow-md opacity-100"
                : "border-l-transparent opacity-65 hover:opacity-95"
            }`}
          >
            <div className="text-[11px] font-mono uppercase text-accent-dark font-semibold">
              {STEPS[7].stageBadge} · STEP 08
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-ink">{STEPS[7].title}</h3>
            <div className="mt-3 space-y-3 text-sm text-muted leading-relaxed">
              <p>
                From the relevance-scored transcript turns, a high-purity subset of interventions
                (<LatexMath math="P(\text{relevant}) > 0.99" />) is isolated to anchor clean
                economic discourse free of procedural boilerplate.
              </p>
              <p>
                Each high-relevance intervention is then evaluated by a{" "}
                <ConceptHover
                  conceptTitle="Zero-Shot NLI Classification Pipeline"
                  snippet={PIPELINE_SNIPPETS.zeroShotPipeline}
                >
                  zero-shot natural language inference classifier
                </ConceptHover>{" "}
                (<code>facebook/bart-large-mnli</code>), computing entailment probabilities over
                the candidate macroeconomic categories without requiring synthetic topic keywords.
              </p>
            </div>
            <div className="mt-5 lg:hidden">{renderStepVisualBody(STEPS[7], true)}</div>
          </article>

          {/* STEP 09 */}
          <article
            ref={(el) => {
              stepRefs.current[8] = el;
            }}
            data-step-index={8}
            onClick={() => setActiveStep(8)}
            className={`panel p-6 transition-all duration-300 border-l-4 scroll-mt-36 ${
              activeStep === 8
                ? "border-l-accent shadow-md opacity-100"
                : "border-l-transparent opacity-65 hover:opacity-95"
            }`}
          >
            <div className="text-[11px] font-mono uppercase text-accent-dark font-semibold">
              {STEPS[8].stageBadge} · STEP 09
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-ink">{STEPS[8].title}</h3>
            <div className="mt-3 space-y-3 text-sm text-muted leading-relaxed">
              <p>
                The{" "}
                <ConceptHover
                  conceptTitle="Macroeconomic Taxonomy & Subclass Hierarchy"
                  snippet={PIPELINE_SNIPPETS.taxonomyHierarchy}
                >
                  13-macroclass discourse taxonomy
                </ConceptHover>{" "}
                is grounded directly in the <strong>academic monetary-economics and central-bank
                communication literature</strong>—spanning dual-mandate objectives (inflation,
                real output, labor slack), policy reaction instruments (rate decisions, monetary
                aggregates, balance-sheet operations), financial stability channels, foreign
                exchange spillovers, fiscal policy, and forward guidance.
              </p>
              <p>
                <strong>Why Subclasses Were Introduced:</strong> Empirical distributions over raw
                meetings show that broad macroclasses such as <em>Growth</em>, <em>Inflation</em>,{" "}
                <em>Monetary Policy</em>, <em>Financial Conditions</em>, <em>Operations</em>, and{" "}
                <em>Communication</em> absorb heavily disproportionate volumes of interventions.
                Introducing <strong>25 subclasses across 7 macroclasses</strong> disaggregates
                overly broad categories—standardizing and balancing intervention counts per leaf
                class while separating distinct economic mechanisms (such as{" "}
                <em>Banking Stress</em> vs. <em>Market Functioning</em>).
              </p>
            </div>
            <div className="mt-5 lg:hidden">{renderStepVisualBody(STEPS[8], true)}</div>
          </article>

          {/* STEP 10 */}
          <article
            ref={(el) => {
              stepRefs.current[9] = el;
            }}
            data-step-index={9}
            onClick={() => setActiveStep(9)}
            className={`panel p-6 transition-all duration-300 border-l-4 scroll-mt-36 ${
              activeStep === 9
                ? "border-l-accent shadow-md opacity-100"
                : "border-l-transparent opacity-65 hover:opacity-95"
            }`}
          >
            <div className="text-[11px] font-mono uppercase text-accent-dark font-semibold">
              {STEPS[9].stageBadge} · STEP 10
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-ink">{STEPS[9].title}</h3>
            <div className="mt-3 space-y-3 text-sm text-muted leading-relaxed">
              <p>
                To construct semantic class prototypes from the labeled intervention embeddings{" "}
                <LatexMath math="\mathbf{E} \in \mathbb{R}^{N \times d}" /> (<LatexMath math="d = 1024" />),
                we select the top 20% highest-confidence interventions{" "}
                <LatexMath math="\mathcal{S}_c" /> within each class{" "}
                <LatexMath math="c \in \{1,\dots,K\}" /> (<LatexMath math="K = 13" />) and compute
                the class average alongside the global embedding mean:
              </p>
              <LatexMath
                display
                math="\boldsymbol{\mu}_c = \frac{1}{|\mathcal{S}_c|}\sum_{\mathbf{e}_i \in \mathcal{S}_c}\mathbf{e}_i, \qquad \boldsymbol{\mu}_{\text{global}} = \frac{1}{N}\sum_{i=1}^{N}\mathbf{e}_i"
              />
              <p>
                <strong>Why Subtract the Global Mean:</strong> Because all FOMC interventions
                share a specialized central-banking vocabulary, raw dense embeddings cluster in a
                narrow anisotropic cone where raw class averages appear nearly collinear and show
                very little cross-topic variation.{" "}
                <ConceptHover
                  conceptTitle="Prototype Averaging, Mean Centering & L2 Normalization"
                  snippet={PIPELINE_SNIPPETS.prototypeMeanCentering}
                >
                  Subtracting the global mean from each prototype
                </ConceptHover>{" "}
                before <LatexMath math="L_2" /> normalization removes the common institutional
                baseline and restores crisp angular separation across{" "}
                <LatexMath math="\mathbf{W}_{\text{tax}} \in \mathbb{R}^{K \times d}" />:
              </p>
              <LatexMath
                display
                math="\tilde{\boldsymbol{\mu}}_c = \boldsymbol{\mu}_c - \boldsymbol{\mu}_{\text{global}}, \qquad \mathbf{w}_c = \frac{\tilde{\boldsymbol{\mu}}_c}{\|\tilde{\boldsymbol{\mu}}_c\|_2}"
              />
            </div>
            <div className="mt-5 lg:hidden">{renderStepVisualBody(STEPS[9], true)}</div>
          </article>

          {/* STEP 11 */}
          <article
            ref={(el) => {
              stepRefs.current[10] = el;
            }}
            data-step-index={10}
            onClick={() => setActiveStep(10)}
            className={`panel p-6 transition-all duration-300 border-l-4 scroll-mt-36 ${
              activeStep === 10
                ? "border-l-accent shadow-md opacity-100"
                : "border-l-transparent opacity-65 hover:opacity-95"
            }`}
          >
            <div className="text-[11px] font-mono uppercase text-accent-dark font-semibold">
              {STEPS[10].stageBadge} · STEP 11
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-ink">{STEPS[10].title}</h3>
            <div className="mt-3 space-y-3 text-sm text-muted leading-relaxed">
              <p>
                Dense 1024-dimensional <code>BAAI/bge-m3</code> embeddings were computed across{" "}
                <strong>all documents in the database</strong>—extending semantic coverage beyond
                transcripts to staff books, minutes, statements, regional speeches, agendas,
                memos, presentations, and press conferences.
              </p>
              <p>
                <strong>Chunking Strategy Across Document Types:</strong> Document families follow
                canonical segmentation rules. In particular,{" "}
                <ConceptHover
                  conceptTitle="Sliding & Fixed Word Windows in Parsing"
                  snippet={PIPELINE_SNIPPETS.slidingWindowsAndChunking}
                >
                  transcripts use sliding and fixed windows
                </ConceptHover>{" "}
                (300–400 word sliding paragraph windows with 50-word overlap on preambles, a fixed
                500-word window cap sub-splitting long monologues, and local sequential windows{" "}
                <LatexMath math="i \pm w" /> in meeting graphs) grouped by speaker turn, whereas
                staff books, minutes, memos, and speeches refine section/district windows into
                sentence-level chunks (<code>_s0000</code>), agendas map one item per chunk, and
                slides normalize <code>[FIG]</code> / <code>[TABLE]</code> blocks.
              </p>
              <p>
                <strong>Dot Product &amp; Cosine Similarity (<em>Similitud</em>):</strong> With
                unit-normalized chunk vectors{" "}
                <LatexMath math="\hat{\mathbf{x}}_i = \mathbf{x}_i / \|\mathbf{x}_i\|_2" /> and
                mean-centered unit prototypes <LatexMath math="\mathbf{w}_c" />,{" "}
                <ConceptHover
                  conceptTitle="Vectorized Dot-Product Cosine Projection"
                  snippet={PIPELINE_SNIPPETS.dotProductCosineProjection}
                >
                  computing matrix dot products
                </ConceptHover>{" "}
                yields exact <strong>cosine similarity</strong> (referred to as{" "}
                <em>similitud</em> / similarity score):
              </p>
              <LatexMath
                display
                math="s_{i,c} = \cos(\mathbf{x}_i, \tilde{\boldsymbol{\mu}}_c) = \frac{\mathbf{x}_i \cdot \tilde{\boldsymbol{\mu}}_c}{\|\mathbf{x}_i\|_2\,\|\tilde{\boldsymbol{\mu}}_c\|_2} = \hat{\mathbf{x}}_i^\top \mathbf{w}_c, \qquad \mathbf{S} = \hat{\mathbf{X}}\mathbf{W}_{\text{tax}}^\top"
              />

              {/* Explicit Methodological Warning / Limitation Callout */}
              <div className="mt-3 rounded-sm border border-amber-400/70 bg-amber-50/90 dark:bg-amber-950/35 dark:border-amber-700/70 p-3.5 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-mono uppercase font-semibold text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Methodological Limitation · Intervention-Only Prototypes
                </div>
                <p className="text-xs text-amber-900/90 dark:text-amber-100/90 leading-relaxed">
                  All prototype vectors <LatexMath math="\mathbf{W}_{\text{tax}}" /> were
                  constructed exclusively from <strong>spoken FOMC transcript
                  interventions</strong>. Extrapolating oral-deliberation prototypes to formal
                  written documents (such as staff Greenbooks, policy statements, and prepared
                  regional speeches) introduces a known stylistic domain shift that can be
                  improved in future releases by building richer, multi-genre prototypes.
                </p>
              </div>
            </div>
            <div className="mt-5 lg:hidden">{renderStepVisualBody(STEPS[10], true)}</div>
          </article>

          {/* STEP 12 */}
          <article
            ref={(el) => {
              stepRefs.current[11] = el;
            }}
            data-step-index={11}
            onClick={() => setActiveStep(11)}
            className={`panel p-6 transition-all duration-300 border-l-4 scroll-mt-36 ${
              activeStep === 11
                ? "border-l-accent shadow-md opacity-100"
                : "border-l-transparent opacity-65 hover:opacity-95"
            }`}
          >
            <div className="text-[11px] font-mono uppercase text-accent-dark font-semibold">
              {STEPS[11].stageBadge} · STEP 12
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-ink">{STEPS[11].title}</h3>
            <div className="mt-3 space-y-3 text-sm text-muted leading-relaxed">
              <p>
                To complement prototype similarity and mitigate single-signal bias, we also
                executed the{" "}
                <ConceptHover
                  conceptTitle="Full-Database Deduplicated Zero-Shot Pass"
                  snippet={PIPELINE_SNIPPETS.fullCorpusZeroShotDedupe}
                >
                  zero-shot classifier across all chunks in the database
                </ConceptHover>{" "}
                (deduplicating identical text hashes via MD5 before scoring both the 13
                macroclasses and 25 subclasses).
              </p>
              <p>
                Pairing precomputed <strong>prototype cosine similarity</strong> with{" "}
                <strong>full-database zero-shot entailment probabilities</strong> and{" "}
                <strong>relevance scores</strong> equips every chunk with multiple independent
                classification signals—allowing researchers to compare, threshold, and
                cross-validate topic dynamics across the entire 1976–2020 FOMC corpus.
              </p>
            </div>
            <div className="mt-5 lg:hidden">{renderStepVisualBody(STEPS[11], true)}</div>
          </article>
        </div>

        {/* RIGHT COLUMN: Sticky Scrollytelling Visual Stage (Desktop) */}
        <div
          style={{ top: "120px" }}
          className="hidden lg:block lg:col-span-7 sticky"
        >
          <div className="panel overflow-hidden shadow-md bg-surface">
            {/* Stage Window Top Bar */}
            <div className="px-5 py-3.5 border-b border-border bg-canvas flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="mono-tag border-accent text-accent-dark bg-accent-soft text-[10px]">
                    {currentStepMeta.stageBadge}
                  </span>
                  <span className="text-[11px] font-mono text-muted">
                    STEP {currentStepMeta.stepCode} OF {String(STEPS.length).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-semibold text-ink truncate mt-1">
                  {currentStepMeta.visualTitle}
                </h3>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={activeStep === 0}
                  onClick={() => scrollToStep(Math.max(0, activeStep - 1))}
                  className="btn-secondary py-1 px-2.5 text-xs font-mono"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={activeStep === STEPS.length - 1}
                  onClick={() => scrollToStep(Math.min(STEPS.length - 1, activeStep + 1))}
                  className="btn-secondary py-1 px-2.5 text-xs font-mono"
                >
                  Next
                </button>
              </div>
            </div>

            {/* Active Visual Body */}
            <div className="p-5 sm:p-6 bg-surface transition-opacity duration-200">
              {renderStepVisualBody(currentStepMeta, false)}
            </div>

            {/* Caption Footer */}
            <div className="px-5 py-3.5 border-t border-border bg-canvas text-xs text-muted leading-relaxed">
              {currentStepMeta.visualCaption}
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          4. Complete Expandable Database Table & Schema Reference
         ===================================================================== */}
      <section className="panel p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-accent-dark font-semibold">
              Stage 02 · Complete Schema Reference
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-ink mt-0.5">
              All {DATABASE_TABLES.length} Parquet Database Tables &amp; Attributes
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-1">
              Full schema specification for every table stored in the compiled 1976–2020 Apache
              Parquet database.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllSchemas((v) => !v)}
            className="btn-secondary text-xs shrink-0"
          >
            <Table2 className="w-3.5 h-3.5 text-accent" />
            {showAllSchemas ? "Hide Full Schema Grid" : "View All Tables Side-by-Side"}
            {showAllSchemas ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {showAllSchemas ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DATABASE_TABLES.map((tbl) => (
              <div
                key={tbl.id}
                className="rounded-sm border border-border bg-canvas p-4 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Database className="w-3.5 h-3.5 text-accent" />
                      <h3 className="text-sm font-mono font-bold text-ink">{tbl.name}</h3>
                    </div>
                    <span className="mono-tag text-[10px]">{tbl.category}</span>
                  </div>
                  <p className="text-xs text-muted leading-relaxed">{tbl.description}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-accent-dark pt-1 border-t border-border/70">
                    <span>Partition: {tbl.partitioning}</span>
                    <span>{tbl.footprint}</span>
                  </div>

                  <table className="w-full text-left border-collapse text-[11px] mt-2">
                    <thead>
                      <tr className="border-b border-border text-[10px] font-mono uppercase text-muted">
                        <th className="py-1 pr-2">Attribute</th>
                        <th className="py-1 pr-2">Type</th>
                        <th className="py-1">Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {tbl.columns.map((c) => (
                        <tr key={c.name}>
                          <td className="py-1 pr-2 font-mono font-medium text-ink whitespace-nowrap">
                            {c.name}
                          </td>
                          <td className="py-1 pr-2 font-mono text-[10px] text-accent-dark whitespace-nowrap">
                            {c.dtype}
                          </td>
                          <td className="py-1 text-muted leading-snug">{c.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {DATABASE_TABLES.map((tbl) => (
              <button
                key={tbl.id}
                type="button"
                onClick={() => {
                  setSelectedTableId(tbl.id);
                  scrollToStep(4);
                }}
                className="text-left p-3 rounded-sm border border-border bg-canvas hover:border-accent transition-colors space-y-1"
              >
                <div className="text-xs font-mono font-semibold text-ink truncate">
                  {tbl.name}
                </div>
                <div className="text-[10px] font-mono text-muted truncate">
                  {tbl.columns.length} attributes
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* =====================================================================
          5. Bottom Navigation Callout
         ===================================================================== */}
      <section className="panel p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-accent font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Ready to Explore the Corpus
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-ink">
            Inspect FOMC Deliberations, Topic Similarities &amp; Zero-Shot Signals Live
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link to="/db-versions" className="btn-secondary text-xs sm:text-sm">
            <Database className="w-4 h-4 text-accent" />
            Database Releases
          </Link>
          <Link to="/explorer" className="btn-primary text-xs sm:text-sm">
            <Search className="w-4 h-4" />
            Open Corpus Explorer
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Fullscreen Figure Lightbox Modal */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxSrc(null)}
        >
          <div
            className="relative max-w-5xl w-full panel bg-surface overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-ink truncate">
                {lightboxSrc.title}
              </span>
              <button
                type="button"
                onClick={() => setLightboxSrc(null)}
                aria-label="Close expanded figure"
                className="h-8 w-8 inline-flex items-center justify-center text-muted hover:text-ink border border-border rounded-sm hover:border-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-white p-4 flex items-center justify-center max-h-[75vh] overflow-auto">
              <img
                src={lightboxSrc.src}
                alt={lightboxSrc.title}
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>
            <div className="px-5 py-3 border-t border-border bg-surface text-xs text-muted leading-relaxed">
              {lightboxSrc.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HowItWorksPage;
