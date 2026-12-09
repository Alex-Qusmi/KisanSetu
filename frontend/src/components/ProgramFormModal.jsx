import { useEffect, useState } from "react";
import { X } from "lucide-react";
import api from "../api/axiosInstance";
const PROGRAM_TYPES = ["SCHEME", "TOOL", "TRAINING", "COLLABORATION", "EVENT"];

export default function ProgramFormModal({
  isOpen,
  onClose,
  program,
  villages,
  onSaved,
}) {
  const isEdit = Boolean(program?.id);

  const [form, setForm] = useState({
    title: "",
    type: "SCHEME",
    villageId: "",
    description: "",
    eligibility: "",
    location: "",
    deadline: "",
    officialSource: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");


  useEffect(() => {
    if (!isOpen) return;
    setError("");
    if (program) {
      setForm({
        title: program.title || "",
        type: (program.type || "SCHEME").toUpperCase(),
        villageId: program.village?.id ? String(program.village.id) : "",
        description: program.description || "",
        eligibility: program.eligibility || "",
        location: program.location || "",
        deadline: program.deadline || "",
        officialSource: program.officialSource || "",
      });
    } else {
      setForm({
        title: "",
        type: "SCHEME",
        villageId: villages[0]?.id ? String(villages[0].id) : "",
        description: "",
        eligibility: "",
        location: "",
        deadline: "",
        officialSource: "",
      });
    }
  }, [isOpen, program, villages]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      title: form.title.trim(),
      type: form.type,
      description: form.description.trim(),
      eligibility: form.eligibility.trim() || null,
      location: form.location.trim() || null,
      deadline: form.deadline.trim() || null,
      officialSource: form.officialSource.trim() || null,
      village: { id: Number(form.villageId) },
    };

    try {
      if (isEdit) {
        await api.put(`/api/information/${program.id}`, payload);
        onSaved("Program updated successfully.");
      } else {
        await api.post("/api/information", payload);
        onSaved("New program created as DRAFT. Verify and publish it to go live.");
      }
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(
        typeof msg === "string" && msg.trim()
          ? msg
          : "Could not save program. Please check all required fields."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="program-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-only max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-surface p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted">
              {isEdit ? "Edit Program" : "New Village Program"}
            </p>
            <h2
              id="program-modal-title"
              className="mt-0.5 font-serif text-2xl font-normal text-ink"
            >
              {isEdit ? program.title : "Add scheme, tool, or training"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer touch-manipulation items-center justify-center rounded-full text-muted transition-colors hover:bg-subtle hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="prog-title"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Program title
            </label>
            <input
              id="prog-title"
              type="text"
              required
              placeholder="e.g., Free Solar Pump & Borewell Subsidy"
              value={form.title}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, title: e.target.value }))
              }
              className="min-h-[44px] w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink focus:bg-surface"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prog-type"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Category
              </label>
              <select
                id="prog-type"
                required
                value={form.type}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, type: e.target.value }))
                }
                className="min-h-[44px] w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink outline-none focus:border-ink focus:bg-surface"
              >
                {PROGRAM_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="prog-village"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Target village
              </label>
              <select
                id="prog-village"
                required
                value={form.villageId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, villageId: e.target.value }))
                }
                className="min-h-[44px] w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink outline-none focus:border-ink focus:bg-surface"
              >
                <option value="">Select village</option>
                {villages.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                    {v.district ? ` (${v.district})` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="prog-desc"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Description
            </label>
            <textarea
              id="prog-desc"
              rows={3}
              required
              placeholder="Clear summary of benefits and how farmers can apply directly..."
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink focus:bg-surface"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prog-elig"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Eligibility <span className="text-muted">(optional)</span>
              </label>
              <input
                id="prog-elig"
                type="text"
                placeholder="Smallholder farmers"
                value={form.eligibility}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, eligibility: e.target.value }))
                }
                className="min-h-[44px] w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink focus:bg-surface"
              />
            </div>

            <div>
              <label
                htmlFor="prog-loc"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Location <span className="text-muted">(optional)</span>
              </label>
              <input
                id="prog-loc"
                type="text"
                placeholder="Panchayat Bhawan"
                value={form.location}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, location: e.target.value }))
                }
                className="min-h-[44px] w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink focus:bg-surface"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prog-deadline"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Deadline <span className="text-muted">(optional)</span>
              </label>
              <input
                id="prog-deadline"
                type="text"
                placeholder="2026-12-31"
                value={form.deadline}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, deadline: e.target.value }))
                }
                className="min-h-[44px] w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink focus:bg-surface"
              />
            </div>

            <div>
              <label
                htmlFor="prog-source"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Official source URL / Dept
              </label>
              <input
                id="prog-source"
                type="text"
                placeholder="https://pmkisan.gov.in"
                value={form.officialSource}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    officialSource: e.target.value,
                  }))
                }
                className="min-h-[44px] w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink focus:bg-surface"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] cursor-pointer touch-manipulation rounded-full border border-border bg-surface px-5 text-sm font-medium text-ink transition-colors hover:border-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !form.villageId}
              className="min-h-[44px] cursor-pointer touch-manipulation rounded-full bg-accent px-6 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : isEdit ? "Save changes" : "Create program"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}