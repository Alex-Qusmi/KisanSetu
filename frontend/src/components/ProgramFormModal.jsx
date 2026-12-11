import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import api from "../api/axiosInstance";
import { useLanguage } from "../context/LanguageContext";

const PROGRAM_TYPES = ["SCHEME", "TOOL", "TRAINING", "COLLABORATION", "EVENT"];

const MAX_SMS_LENGTH = 155;
const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const DOMAIN_URL_REGEX =
  /^[A-Za-z0-9.-]+\.(in|gov|com|org|nic|edu|net|co|io|app)(\/.*)?$/i;

function sanitizeGsm7(raw) {
  if (!raw || !raw.trim()) return "";
  return raw
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u2014\u2013]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[|\\]/g, "/")
    .replace(/[[{]/g, "(")
    .replace(/[\]}]/g, ")")
    .replace(/[~^]/g, "-")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateWordSafe(text, maxLen) {
  if (!text || text.length <= maxLen) return text || "";
  if (maxLen <= 3) return text.slice(0, Math.max(0, maxLen));
  const cut = maxLen - 3;
  let sub = text.slice(0, cut);
  const lastSpace = sub.lastIndexOf(" ");
  if (lastSpace > cut / 2) sub = sub.slice(0, lastSpace);
  return sub.replace(/[,.;:\-\s]+$/, "") + "...";
}

function formatDeadlinePreview(raw) {
  const cleaned = sanitizeGsm7(raw);
  if (!cleaned) return "";
  const iso = cleaned.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    const m = Number(iso[2]) - 1;
    const d = Number(iso[3]);
    if (m >= 0 && m < 12 && d >= 1 && d <= 31) return `By ${d}${MONTHS[m]}`;
  }
  const dmy = cleaned.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  if (dmy) {
    const d = Number(dmy[1]);
    const m = Number(dmy[2]) - 1;
    if (m >= 0 && m < 12 && d >= 1 && d <= 31) return `By ${d}${MONTHS[m]}`;
  }
  return `By ${truncateWordSafe(cleaned, 12)}`;
}

function formatSourcePreview(raw) {
  const cleaned = sanitizeGsm7(raw);
  if (!cleaned) return "";
  const noProto = cleaned
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/+$/, "");
  if (DOMAIN_URL_REGEX.test(noProto)) {
    const compact = noProto.replace(/\?.*$/, "");
    return compact.length > 45 ? compact.slice(0, 45) : compact;
  }
  return `Src:${truncateWordSafe(cleaned, 30)}`;
}

function buildSmsPreview(form, villageName) {
  const title = truncateWordSafe(sanitizeGsm7(form.title) || "Village Notice", 39);
  const desc = sanitizeGsm7(form.description);
  const loc = sanitizeGsm7(form.location) || sanitizeGsm7(villageName);
  const deadlinePart = formatDeadlinePreview(form.deadline);
  const footer = formatSourcePreview(form.officialSource);

  const header = `KisanSetu: ${title}`;

  const metaParts = [];
  if (loc && !desc.toLowerCase().includes(loc.toLowerCase())) {
    metaParts.push(`@${truncateWordSafe(loc, 24)}`);
  }
  if (deadlinePart) metaParts.push(deadlinePart);
  const inlineMeta = metaParts.join(", ");

  let reserved = header.length;
  if (footer) reserved += 1 + footer.length;
  if (desc || inlineMeta) reserved += 1 + inlineMeta.length;

  let finalDesc = "";
  if (desc) {
    const trimmed = inlineMeta ? desc.replace(/\.+$/, "").trim() : desc;
    const spaceBeforeMeta = inlineMeta ? 1 : 0;
    const budget = MAX_SMS_LENGTH - reserved - spaceBeforeMeta;
    if (budget > 10) finalDesc = truncateWordSafe(trimmed, budget);
  }

  const lines = [header];
  if (finalDesc || inlineMeta) {
    lines.push([finalDesc, inlineMeta].filter(Boolean).join(" "));
  }
  if (footer) lines.push(footer);

  const result = lines.join("\n");
  return result.length > MAX_SMS_LENGTH
    ? truncateWordSafe(result, MAX_SMS_LENGTH)
    : result;
}

export default function ProgramFormModal({
  isOpen,
  onClose,
  program,
  villages,
  onSaved,
}) {
  const { t } = useLanguage();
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

  const selectedVillageName = useMemo(() => {
    const found = villages.find((v) => String(v.id) === String(form.villageId));
    return found?.name || "";
  }, [villages, form.villageId]);

  const smsPreview = useMemo(
    () => buildSmsPreview(form, selectedVillageName),
    [form, selectedVillageName]
  );

  const hasNonAscii = useMemo(() => {
    const combined = `${form.title}${form.description}${form.location}${form.deadline}${form.officialSource}`;
    return /[^\x00-\x7F]/.test(combined);
  }, [form]);

  const typeLabelMap = {
    SCHEME: t.badgeScheme,
    TOOL: t.badgeTool,
    TRAINING: t.badgeTraining,
    COLLABORATION: t.badgeCollaboration,
    EVENT: t.badgeEvent,
  };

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
        onSaved(t.msgProgramUpdated);
      } else {
        await api.post("/api/information", payload);
        onSaved(t.msgProgramCreated);
      }
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(
        typeof msg === "string" && msg.trim() ? msg : t.errSaveProgram
      );
    } finally {
      setSaving(false);
    }
  };

  const fieldClass =
    "min-h-[44px] w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-base text-ink outline-none focus:border-ink focus:bg-surface sm:text-sm";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-3 backdrop-blur-[2px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="program-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-only max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-surface p-5 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">
              {isEdit ? t.modalEditProgram : t.modalNewProgram}
            </p>
            <h2
              id="program-modal-title"
              className="mt-0.5 truncate font-serif text-xl font-normal text-ink sm:text-2xl"
            >
              {isEdit ? program.title : t.modalAddTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full text-muted transition-colors hover:bg-subtle hover:text-ink"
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
              {t.progTitleLabel}
            </label>
            <input
              id="prog-title"
              type="text"
              required
              placeholder={t.progTitlePlaceholder}
              value={form.title}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, title: e.target.value }))
              }
              className={fieldClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prog-type"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                {t.progCategoryLabel}
              </label>
              <select
                id="prog-type"
                required
                value={form.type}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, type: e.target.value }))
                }
                className={`${fieldClass} px-3`}
              >
                {PROGRAM_TYPES.map((typeKey) => (
                  <option key={typeKey} value={typeKey}>
                    {typeLabelMap[typeKey] || typeKey}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="prog-village"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                {t.progTargetVillageLabel}
              </label>
              <select
                id="prog-village"
                required
                value={form.villageId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, villageId: e.target.value }))
                }
                className={`${fieldClass} px-3`}
              >
                <option value="">{t.progSelectVillage}</option>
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
              {t.progDescLabel}
            </label>
            <textarea
              id="prog-desc"
              rows={3}
              required
              placeholder={t.progDescPlaceholder}
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-base text-ink outline-none focus:border-ink focus:bg-surface sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prog-elig"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                {t.eligibility}{" "}
                <span className="text-muted">{t.optionalLabel}</span>
              </label>
              <input
                id="prog-elig"
                type="text"
                placeholder={t.progEligPlaceholder}
                value={form.eligibility}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, eligibility: e.target.value }))
                }
                className={fieldClass}
              />
            </div>

            <div>
              <label
                htmlFor="prog-loc"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                {t.location}{" "}
                <span className="text-muted">{t.optionalLabel}</span>
              </label>
              <input
                id="prog-loc"
                type="text"
                placeholder={t.progLocPlaceholder}
                value={form.location}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, location: e.target.value }))
                }
                className={fieldClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prog-deadline"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                {t.deadline}{" "}
                <span className="text-muted">{t.optionalLabel}</span>
              </label>
              <input
                id="prog-deadline"
                type="text"
                placeholder="2026-12-31"
                value={form.deadline}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, deadline: e.target.value }))
                }
                className={fieldClass}
              />
            </div>

            <div>
              <label
                htmlFor="prog-source"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                {t.progSourceLabel}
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
                className={fieldClass}
              />
            </div>
          </div>

          {/* Live 155-Char GSM-7 SMS Preview */}
          {(form.title.trim() || form.description.trim()) && (
            <div className="rounded-xl border border-border bg-canvas/80 p-3.5">
              <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
                <span className="text-muted">{t.smsPreviewTitle}</span>
                <span className="tabular-nums text-verified">
                  {smsPreview.length}/{MAX_SMS_LENGTH}
                </span>
              </div>
              <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink">
                {smsPreview}
              </pre>
              {hasNonAscii && (
                <p className="mt-2 text-[11px] text-amber-800">
                  {t.smsPreviewAsciiWarn}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] w-full cursor-pointer touch-manipulation rounded-full border border-border bg-surface px-5 text-sm font-medium text-ink transition-colors hover:border-ink sm:w-auto"
            >
              {t.btnCancel}
            </button>
            <button
              type="submit"
              disabled={saving || !form.villageId}
              className="min-h-[44px] w-full cursor-pointer touch-manipulation rounded-full bg-accent px-6 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {saving
                ? t.btnSaving
                : isEdit
                ? t.btnSaveChanges
                : t.btnCreateProgram}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}