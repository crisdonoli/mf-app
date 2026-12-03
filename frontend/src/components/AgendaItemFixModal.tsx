/** Modal for proposing a correction to a transcript chunk's assigned FOMC agenda item. */

import React, { useEffect, useState } from "react";
import { Pencil, X } from "lucide-react";
import { api } from "../lib/api";
import type { AgendaItemSummary, DocumentChunk } from "../types/api";

interface AgendaItemFixModalProps {
  open: boolean;
  onClose: () => void;
  docType: string;
  meetingDate: string;
  chunk: DocumentChunk | null;
  agendaItems: AgendaItemSummary[];
}

export const AgendaItemFixModal: React.FC<AgendaItemFixModalProps> = ({
  open,
  onClose,
  docType,
  meetingDate,
  chunk,
  agendaItems,
}) => {
  const [selectedLabel, setSelectedLabel] = useState<string>("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open && chunk) {
      setSelectedLabel(chunk.section || "");
      setNote("");
      setStatusMsg(null);
    }
  }, [open, chunk]);

  if (!open || !chunk) return null;

  const currentItem = agendaItems.find((a) => a.label === chunk.section);
  const proposedItem = agendaItems.find((a) => a.label === selectedLabel);
  const unchanged = (selectedLabel || "") === (chunk.section || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (unchanged && !note.trim()) {
      setStatusMsg("Select a different agenda item or add an explanation.");
      return;
    }
    setSubmitting(true);
    setStatusMsg(null);
    try {
      await api.submitFixRequest({
        kind: "fix_agenda_item",
        doc_type: docType,
        meeting_date: meetingDate,
        original_table_id: chunk.chunk_id,
        chunk_text: chunk.text_content.slice(0, 600),
        original_distribution: {
          section: chunk.section || "",
          sec_n: currentItem?.sec_n ?? null,
          agenda_text: currentItem?.text ?? "",
        },
        proposed_distribution: {
          section: selectedLabel || "",
          sec_n: proposedItem?.sec_n ?? null,
          agenda_text: proposedItem?.text ?? "",
        },
        user_note:
          note.trim() ||
          `Reassign agenda item from "${chunk.section || "Unassigned"}" to "${
            selectedLabel || "Unassigned"
          }".`,
      });
      setStatusMsg("Correction submitted to the Administrator review queue.");
      setTimeout(() => {
        setStatusMsg(null);
        onClose();
      }, 900);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="panel w-full max-w-xl p-6 shadow-lg max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between pb-3 border-b border-border">
          <div>
            <h3 className="text-base font-semibold text-ink flex items-center gap-2">
              <Pencil className="w-4 h-4 text-accent" />
              Correct Agenda Item Label
            </h3>
            <p className="text-xs font-mono text-muted mt-0.5">
              {meetingDate} · #{chunk.sequence_num}
              {chunk.speaker ? ` · ${chunk.speaker}` : ""} · {chunk.chunk_id}
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-zinc-400 hover:text-ink">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 overflow-y-auto pr-1">
          <div className="p-2.5 bg-canvas border border-border rounded-sm text-xs text-zinc-600 max-h-24 overflow-y-auto whitespace-pre-wrap">
            {chunk.text_content.slice(0, 500)}
            {chunk.text_content.length > 500 ? "..." : ""}
          </div>

          <div className="text-xs font-mono text-muted">
            Current label:{" "}
            <span className="text-ink font-semibold">{chunk.section || "Unassigned"}</span>
            {currentItem && (
              <span className="text-zinc-500"> — {currentItem.text.slice(0, 120)}</span>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-muted mb-1.5">
              Select Correct Agenda Item
            </label>
            <div className="space-y-1.5 max-h-56 overflow-y-auto border border-border rounded-sm p-2 bg-canvas">
              {agendaItems.map((item) => {
                const isSelected = selectedLabel === item.label;
                return (
                  <label
                    key={item.sec_n}
                    className={`flex items-start gap-2.5 p-2 rounded-sm cursor-pointer border transition-colors ${
                      isSelected
                        ? "border-accent bg-accent/10"
                        : "border-transparent hover:bg-surface"
                    }`}
                  >
                    <input
                      type="radio"
                      name="agenda-item-fix"
                      value={item.label}
                      checked={isSelected}
                      onChange={() => setSelectedLabel(item.label)}
                      className="mt-0.5"
                    />
                    <div className="text-xs leading-snug">
                      <span className="font-mono font-semibold text-ink">{item.label}</span>
                      <span className="text-zinc-600"> — {item.text}</span>
                    </div>
                  </label>
                );
              })}

              <label
                className={`flex items-start gap-2.5 p-2 rounded-sm cursor-pointer border transition-colors ${
                  selectedLabel === ""
                    ? "border-accent bg-accent/10"
                    : "border-transparent hover:bg-surface"
                }`}
              >
                <input
                  type="radio"
                  name="agenda-item-fix"
                  value=""
                  checked={selectedLabel === ""}
                  onChange={() => setSelectedLabel("")}
                  className="mt-0.5"
                />
                <div className="text-xs leading-snug">
                  <span className="font-mono font-semibold text-ink">Unassigned / None</span>
                  <span className="text-zinc-500">
                    {" "}
                    — Procedural remark or not tied to an agenda item
                  </span>
                </div>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-muted mb-1">
              Justification / Note (optional)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Explain why this intervention belongs to the selected agenda item..."
              className="input-field text-xs"
            />
          </div>

          {statusMsg && <p className="text-xs font-mono text-accent-dark">{statusMsg}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary text-xs">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary text-xs">
              {submitting ? "Submitting..." : "Submit Label Correction"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
