/** Database Versions & Release Notes page — explains features and updates for each FOMC DB release. */

import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Check,
  Database,
  FileCheck2,
  HardDrive,
  Hash,
  Layers,
  Sparkles,
} from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";

interface ReleaseDetail {
  headline: string;
  badge?: string;
  highlights: { title: string; description: string }[];
}

const RELEASE_CATALOG: Record<string, ReleaseDetail> = {
  "1.4.0": {
    headline: "Agenda-Linked Transcripts & Interactive Label Auditing",
    badge: "Latest",
    highlights: [
      {
        title: "Agenda Item Numbers on Transcript Interventions (Item N)",
        description:
          "Enriches 141,617 transcript speaker turns across 366 FOMC meetings (1976–2019) with their corresponding agenda point (sec_n) via deterministic IDF-weighted lexical coverage and monotone dynamic programming.",
      },
      {
        title: "Hover Preview of Linked FOMC Agenda Items",
        description:
          "Hovering over any Item N badge in the Explorer displays the full linked agenda item description from that meeting (resolving ±1–2 day offsets on two-day meetings).",
      },
      {
        title: "Agenda Item Label Correction Workflow",
        description:
          "Researchers can click any Item N badge or edit icon to propose a corrected agenda item label, integrated directly into the Administrator review queue and accepted_fixes.parquet ledger.",
      },
      {
        title: "Full Transcript-Item Provenance",
        description:
          "Bundles all 44 yearly transcript_items Parquet partitions alongside text_metadata and agenda_items for full auditability and downstream analysis.",
      },
    ],
  },
  "1.3.0": {
    headline: "Canonical Per-Document Chunking & Per-Sentence Classification Scores",
    highlights: [
      {
        title: "Canonical Per-doc_type Chunking (1976–2020)",
        description:
          "Standardizes segmentation across the full corpus: transcripts grouped by speaker turn (dialogue_id), agendas by numbered item (sec_n.subsec_n), books/minutes/speeches/memos/press conferences by sentence, and presentations with normalized [FIG] and [TABLE] tokens.",
      },
      {
        title: "Per-Sentence Zero-Shot Topic & Relevance Scores",
        description:
          "Adds partitioned float32 zero-shot distributions (13 macro categories + 24 sub-classes) and binary relevance probabilities (p_relevant) aligned 1:1 with every canonical chunk.",
      },
      {
        title: "Chunk-Pooled BGE-M3 Prototype Similarities",
        description:
          "Stores compact float32 ZSTD similarity matrices mean-pooled to chunk level across all 1976–2020 documents (2,318,062 indexed chunks in 259.87 MB).",
      },
      {
        title: "Unified Agenda IDs, Participants & Manifest Fingerprinting",
        description:
          "Normalizes agenda_items chunk IDs (agendas_YYYY-MM-DD_SS_UU), bundles flat and yearly participant rosters, and tracks reproducible builds via VERSION.json and manifest.json fingerprints.",
      },
    ],
  },
};

export const DbVersionsPage: React.FC = () => {
  const { activeDbVersion, availableDbVersions, switchingDbVersion, switchDbVersion } =
    useWorkspace();

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <section className="panel p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-accent">
            <Database className="w-3.5 h-3.5" />
            Database Releases &amp; Changelog
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
            FOMC Corpus Database Versions
          </h1>
          <p className="text-sm text-muted leading-relaxed">
            Each MiningFOMC database release is a self-contained, fingerprinted Parquet snapshot
            (1976–2020). You can switch between installed versions at any time to compare outputs
            or reproduce earlier analyses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {activeDbVersion && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-accent/40 bg-accent/10 text-xs font-mono text-ink">
              <Check className="w-3.5 h-3.5 text-accent" />
              Active: <strong>{activeDbVersion.tag}</strong>
            </span>
          )}
          <Link to="/explorer" className="btn-secondary text-xs py-1.5 px-3">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Explorer
          </Link>
        </div>
      </section>

      {/* Release Cards */}
      <div className="space-y-5">
        {availableDbVersions.map((ver) => {
          const isActive = activeDbVersion?.version === ver.version;
          const detail = RELEASE_CATALOG[ver.version];
          const formattedDate = ver.generated_at
            ? ver.generated_at.slice(0, 10)
            : "—";

          return (
            <section
              key={ver.version}
              className={`panel p-6 space-y-5 transition-colors ${
                isActive ? "border-accent/60" : ""
              }`}
            >
              {/* Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-border">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-mono font-semibold text-ink">{ver.tag}</span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-accent/15 border border-accent/40 text-[10px] font-mono uppercase text-accent font-semibold">
                        <Check className="w-3 h-3" />
                        Active
                      </span>
                    )}
                    {detail?.badge && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-canvas border border-border text-[10px] font-mono uppercase text-muted">
                        <Sparkles className="w-3 h-3 text-accent" />
                        {detail.badge}
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-semibold text-ink">
                    {detail?.headline || `FOMC Database Release ${ver.tag}`}
                  </h2>
                  {ver.notes && (
                    <p className="text-xs text-muted leading-relaxed max-w-3xl">{ver.notes}</p>
                  )}
                </div>

                <div className="shrink-0">
                  {isActive ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-border bg-canvas text-xs font-mono text-muted">
                      <FileCheck2 className="w-3.5 h-3.5 text-accent" />
                      Currently Selected
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={switchingDbVersion}
                      onClick={() => switchDbVersion(ver.version)}
                      className="btn-primary text-xs py-1.5 px-3"
                    >
                      {switchingDbVersion ? "Switching..." : `Switch to ${ver.tag}`}
                    </button>
                  )}
                </div>
              </div>

              {/* Metadata Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-sm border border-border bg-canvas">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-muted">
                    <Calendar className="w-3 h-3 text-accent" />
                    Generated
                  </div>
                  <div className="text-xs font-mono font-semibold text-ink mt-1">
                    {formattedDate}
                  </div>
                </div>
                <div className="p-3 rounded-sm border border-border bg-canvas">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-muted">
                    <Layers className="w-3 h-3 text-accent" />
                    Indexed Chunks
                  </div>
                  <div className="text-xs font-mono font-semibold text-ink mt-1">
                    {ver.total_indexed_chunks
                      ? ver.total_indexed_chunks.toLocaleString()
                      : "—"}
                  </div>
                </div>
                <div className="p-3 rounded-sm border border-border bg-canvas">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-muted">
                    <HardDrive className="w-3 h-3 text-accent" />
                    Dataset Size
                  </div>
                  <div className="text-xs font-mono font-semibold text-ink mt-1">
                    {ver.total_human_size || "—"}
                  </div>
                </div>
                <div className="p-3 rounded-sm border border-border bg-canvas">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-muted">
                    <Hash className="w-3 h-3 text-accent" />
                    Fingerprint
                  </div>
                  <div className="text-xs font-mono font-semibold text-ink mt-1 truncate">
                    {ver.fingerprint || "—"}
                  </div>
                </div>
              </div>

              {/* Detailed Feature List */}
              {detail && (
                <div className="space-y-2.5">
                  <h3 className="text-[11px] font-mono uppercase tracking-wider text-muted">
                    Features &amp; Updates in {ver.tag}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {detail.highlights.map((h) => (
                      <div
                        key={h.title}
                        className="p-3.5 rounded-sm border border-border bg-canvas space-y-1"
                      >
                        <div className="text-xs font-semibold text-ink">{h.title}</div>
                        <p className="text-xs text-muted leading-relaxed">{h.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })}

        {availableDbVersions.length === 0 && (
          <div className="panel p-8 text-center text-xs font-mono text-muted">
            Loading available database versions...
          </div>
        )}
      </div>
    </div>
  );
};
