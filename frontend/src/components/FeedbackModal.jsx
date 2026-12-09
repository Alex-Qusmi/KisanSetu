import { useEffect, useState } from "react";
import { X } from "lucide-react";
import api from "../api/axiosInstance";

const RESPONSE_OPTIONS = [
  "Middleman demanded extra fee",
  "Program was helpful",
  "Need more information",
  "Incorrect details reported",
];

export default function FeedbackModal({
  isOpen,
  onClose,
  program,
  farmerId,
  onSubmitted,
}) {
  const [responseType, setResponseType] = useState(RESPONSE_OPTIONS[0]);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setResponseType(RESPONSE_OPTIONS[0]);
    setComment("");
    setError("");
  }, [isOpen, program]);

  if (!isOpen || !program) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await api.post("/api/feedback", {
        farmer: farmerId ? { id: farmerId } : undefined,
        information: { id: program.id },
        response: responseType,
        comment: comment.trim(),
      });
      onSubmitted?.("Your feedback has been sent to the KisanSetu admin.");
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(
        typeof msg === "string" && msg.trim()
          ? msg
          : "Could not submit feedback. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-only w-full max-w-md rounded-2xl border border-border bg-surface p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted">
              Report Fee / Feedback
            </p>
            <h2
              id="feedback-modal-title"
              className="mt-1 font-serif text-2xl font-normal text-ink"
            >
              {program.title}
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

        <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
          Did someone ask for extra money for a free scheme or tool? Report it
          directly to the admin.
        </p>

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
              htmlFor="fb-response"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Reason
            </label>
            <select
              id="fb-response"
              value={responseType}
              onChange={(e) => setResponseType(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-ink focus:bg-surface"
            >
              {RESPONSE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="fb-comment"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Details
            </label>
            <textarea
              id="fb-comment"
              rows={3}
              required
              placeholder="Write what happened or what help you need..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-ink focus:bg-surface"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] cursor-pointer touch-manipulation rounded-full border border-border bg-surface px-5 text-sm font-medium text-ink transition-colors hover:border-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] cursor-pointer touch-manipulation rounded-full bg-accent px-6 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Sending..." : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}