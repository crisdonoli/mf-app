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
import type { AuditTestSummary } from "../types/api";

interface ReleaseDetail {
  headline: string;
  badge?: string;
  highlights: { title: string; description: string }[];
}

const RELEASE_CATALOG: Record<string, ReleaseDetail> = {
  "1.5.0": {
    headline: "2003–2008 HTML Beige Books & Participant Disambiguation",
    badge: "Latest",
    highlights: [
      {
        title: "2003–2008 HTML Beige Books Recovery (+37 Documents)",
        description:
          "Fixed HTML Beige Book URL discovery in download.py and ingested all 37 missing 2003–2008 FullReport HTML Beige Books into text_metadata (297/297 Beige Books with 100% coverage).",
      },
      {
        title: "Curated Participant Disambiguation (participants_patch.json)",
        description:
          "Resolved all speaker_id collisions and duplicate board_member_name matches (Elizabeth C. Klee, Susan M. Phillips, Stephanie R. Aaronson, Gary H. Stern, Manuel/Jennifer/Karen Johnson, Preston/Antoine Martin, Michelle/Christopher Smith) via a reproducible patch applied automatically on rebuild.",
      },
      {
        title: "Automated Database Audit Report Bundling",
        description:
          "Every database release now automatically bundles audit_report.md and embeds structured T01–T06 audit results inside VERSION.json and manifest.json.",
      },
    ],
  },
  "1.4.0": {
    headline: "Agenda-Linked Transcripts & Interactive Label Auditing",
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

function splitNotesAndAudit(
  rawNotes?: string,
  structuredAudit?: AuditTestSummary[]
): { cleanNotes: string; auditRows: AuditTestSummary[] } {
  const notes = rawNotes || "";
  if (structuredAudit && structuredAudit.length > 0) {
    const idx = notes.indexOf("\n\nAudit Report");
    return {
      cleanNotes: (idx >= 0 ? notes.slice(0, idx) : notes).trim(),
      auditRows: structuredAudit,
    };
  }
  const idx = notes.indexOf("Audit Report");
  if (idx < 0) {
    return { cleanNotes: notes.trim(), auditRows: [] };
  }
  const cleanNotes = notes.slice(0, idx).trim();
  const tableLines = notes
    .slice(idx)
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|"));

  const auditRows: AuditTestSummary[] = [];
  for (const line of tableLines) {
    const cells = line
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());
    if (cells.length < 3) continue;
    if (cells[0].toLowerCase() === "test" || /^[-:\s]+$/.test(cells[0])) continue;
    auditRows.push({
      test: cells[0].replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"),
      status: cells[1],
      summary: cells[2],
      duration: cells[3] || "",
    });
  }
  return { cleanNotes, auditRows };
}

function statusPillClasses(status: string): string {
  const upper = status.toUpperCase();
  if (upper.includes("PASS")) {
    return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
  }
  if (upper.includes("WARN")) {
    return "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30";
  }
  if (upper.includes("FAIL") || upper.includes("ERROR")) {
    return "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30";
  }
  return "bg-canvas text-muted border-border";
}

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
          const { cleanNotes, auditRows } = splitNotesAndAudit(ver.notes, ver.audit_summary);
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
                  {cleanNotes && (
                    <p className="text-xs text-muted leading-relaxed max-w-3xl">{cleanNotes}</p>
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

              {/* Audit Report Summary Table */}
              {auditRows.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[11px] font-mono uppercase tracking-wider text-muted">
                      Database Audit Summary ({ver.audit_report || "audit_report.md"})
                    </h3>
                  </div>
                  <div className="overflow-x-auto rounded-sm border border-border bg-canvas">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-border text-[10px] font-mono uppercase text-muted">
                          <th className="py-2 px-3 font-medium">Test</th>
                          <th className="py-2 px-3 font-medium whitespace-nowrap">Status</th>
                          <th className="py-2 px-3 font-medium">Summary</th>
                          <th className="py-2 px-3 font-medium text-right whitespace-nowrap">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {auditRows.map((row) => (
                          <tr key={row.test} className="align-top">
                            <td className="py-2 px-3 font-mono text-[11px] font-medium text-ink whitespace-nowrap">
                              {row.test}
                            </td>
                            <td className="py-2 px-3 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-1.5 py-0.5 rounded-sm border text-[10px] font-mono font-semibold ${statusPillClasses(row.status)}`}
                              >
                                {row.status}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-muted leading-relaxed">{row.summary}</td>
                            <td className="py-2 px-3 font-mono text-[11px] text-muted text-right whitespace-nowrap">
                              {row.duration ? `${row.duration}s` : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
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
