/** Modal for proposing a correction to a participant's metadata (transcription error, role, gender, affiliation). */

import React, { useEffect, useState } from "react";
import { Pencil, X } from "lucide-react";
import { api } from "../lib/api";
import type { ParticipantItem } from "../types/api";

interface ParticipantFixModalProps {
  open: boolean;
  onClose: () => void;
  participant: ParticipantItem | null;
}

const ROLE_CATEGORIES = ["member", "president", "alternate_member", "staff", "unknown"];
const GENDER_OPTIONS = ["", "Male", "Female"];

export const ParticipantFixModal: React.FC<ParticipantFixModalProps> = ({
  open,
  onClose,
  participant,
}) => {
  const [nameRaw, setNameRaw] = useState("");
  const [role, setRole] = useState("");
  const [roleCategory, setRoleCategory] = useState("unknown");
  const [gender, setGender] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [speakerIds, setSpeakerIds] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open && participant) {
      setNameRaw(participant.name_raw || "");
      setRole(participant.role || "");
      setRoleCategory(participant.role_category || "unknown");
      setGender(participant.gender || "");
      setAffiliation(participant.affiliation || participant.institution || "");
      setSpeakerIds(participant.speaker_ids || "");
      setNote("");
      setStatusMsg(null);
    }
  }, [open, participant]);

  if (!open || !participant) return null;

  const original = {
    participant_id: participant.participant_id,
    name_raw: participant.name_raw,
    role: participant.role,
    role_category: participant.role_category,
    gender: participant.gender,
    affiliation: participant.affiliation || participant.institution,
    speaker_ids: participant.speaker_ids,
  };

  const proposed = {
    participant_id: participant.participant_id,
    name_raw: nameRaw.trim(),
    role: role.trim(),
    role_category: roleCategory,
    gender,
    affiliation: affiliation.trim(),
    speaker_ids: speakerIds.trim(),
  };

  const unchanged =
    proposed.name_raw === original.name_raw &&
    proposed.role === original.role &&
    proposed.role_category === original.role_category &&
    proposed.gender === original.gender &&
    proposed.affiliation === original.affiliation &&
    proposed.speaker_ids === original.speaker_ids;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (unchanged && !note.trim()) {
      setStatusMsg("Modify at least one field or explain the transcription issue.");
      return;
    }
    setSubmitting(true);
    setStatusMsg(null);
    try {
      await api.submitFixRequest({
        kind: "fix_participant",
        doc_type: "participants",
        meeting_date: "",
        original_table_id: `participant::${participant.participant_id}`,
        chunk_text: `${participant.name_raw} (${participant.role_category}, ${
          participant.gender || "Unknown"
        }) — ${participant.role || "No role"} [${participant.speaker_ids}]`,
        original_distribution: original,
        proposed_distribution: proposed,
        user_note:
          note.trim() ||
          `Proposed participant metadata correction for ${participant.name_raw} (#${participant.participant_id}).`,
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
              Correct Participant Entry
            </h3>
            <p className="text-xs font-mono text-muted mt-0.5">
              ID #{participant.participant_id} · {participant.name_raw} ·{" "}
              {participant.n_turns.toLocaleString()} turns
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-zinc-400 hover:text-ink">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-muted mb-1">
                Name (raw / transcribed)
              </label>
              <input
                type="text"
                value={nameRaw}
                onChange={(e) => setNameRaw(e.target.value)}
                className="input-field text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-muted mb-1">
                Speaker IDs
              </label>
              <input
                type="text"
                value={speakerIds}
                onChange={(e) => setSpeakerIds(e.target.value)}
                placeholder="e.g. chair_greenspan"
                className="input-field text-xs font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-muted mb-1">
                Role Category
              </label>
              <select
                value={roleCategory}
                onChange={(e) => setRoleCategory(e.target.value)}
                className="input-field text-xs font-mono"
              >
                {ROLE_CATEGORIES.map((rc) => (
                  <option key={rc} value={rc}>
                    {rc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-muted mb-1">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="input-field text-xs font-mono"
              >
                {GENDER_OPTIONS.map((g) => (
                  <option key={g || "unknown"} value={g}>
                    {g || "Unknown / Unspecified"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-muted mb-1">
              Role / Title
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="input-field text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-muted mb-1">
              Affiliation / Institution
            </label>
            <input
              type="text"
              value={affiliation}
              onChange={(e) => setAffiliation(e.target.value)}
              className="input-field text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-muted mb-1">
              Notes / Transcription Issue (optional)
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Explain if this name is misspelled, duplicated with another participant ID, or has an incorrect role/gender..."
              className="input-field text-xs"
            />
          </div>

          {statusMsg && <p className="text-xs font-mono text-accent-dark">{statusMsg}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary text-xs">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary text-xs">
              {submitting ? "Submitting..." : "Submit Correction Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
