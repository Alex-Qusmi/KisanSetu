import { useEffect, useState } from "react";
import { X } from "lucide-react";
import api from "../api/axiosInstance";

const LANGUAGES = ["Hindi", "English", "Garhwali", "Kumaoni"];

export default function ProfileDrawer({ isOpen, onClose, profile, onUpdated }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    language: "Hindi",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen || !profile) return;
    setError("");
    setForm({
      name: profile.name || "",
      phone: profile.phone || "",
      email: profile.email || "",
      language: profile.language || "Hindi",
    });
  }, [isOpen, profile]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        language: form.language,
      };
      const { data } = await api.put("/api/farmers/me", payload);
      onUpdated(data || { ...profile, ...payload });
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(
        typeof msg === "string" && msg.trim()
          ? msg
          : "Could not update profile. Please check your details and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-drawer-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-only flex h-full w-full max-w-md flex-col justify-between border-l border-border bg-surface p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted">
                Farmer Profile
              </p>
              <h2
                id="profile-drawer-title"
                className="mt-0.5 font-serif text-2xl font-normal text-ink"
              >
                Edit your details
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile drawer"
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation items-center justify-center rounded-full text-muted transition-colors hover:bg-subtle hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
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

          <form id="profile-edit-form" onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="prof-name"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Full name
              </label>
              <input
                id="prof-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                className="min-h-[44px] w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-ink focus:bg-surface"
              />
            </div>

            <div>
              <label
                htmlFor="prof-phone"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                10-digit mobile number (SMS)
              </label>
              <input
                id="prof-phone"
                type="tel"
                required
                pattern="[0-9]{10}"
                maxLength={10}
                value={form.phone}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                  }))
                }
                className="min-h-[44px] w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-ink focus:bg-surface"
              />
            </div>

            <div>
              <label
                htmlFor="prof-email"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Email <span className="text-muted">(optional)</span>
              </label>
              <input
                id="prof-email"
                type="email"
                placeholder="name@example.com"
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
                className="min-h-[44px] w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-ink focus:bg-surface"
              />
            </div>

            <div>
              <label
                htmlFor="prof-lang"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Preferred SMS language
              </label>
              <select
                id="prof-lang"
                value={form.language}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, language: e.target.value }))
                }
                className="min-h-[44px] w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-ink focus:bg-surface"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </form>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] cursor-pointer touch-manipulation rounded-full border border-border bg-surface px-5 text-sm font-medium text-ink transition-colors hover:border-ink"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="profile-edit-form"
            disabled={saving}
            className="min-h-[44px] cursor-pointer touch-manipulation rounded-full bg-accent px-6 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}