import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Flag,
  Globe,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  RefreshCw,
  UserPen,
  X,
} from "lucide-react";
import Navbar from "../components/Navbar";
import ProfileDrawer from "../components/ProfileDrawer";
import FeedbackModal from "../components/FeedbackModal";
import api from "../api/axiosInstance";
import { getStoredUser, saveSession } from "../utils/authStorage";
import { useLanguage } from "../context/LanguageContext";

function isValidHttpUrl(url) {
  return typeof url === "string" && /^https?:\/\//i.test(url.trim());
}

export default function FarmerPage() {
  const { lang: uiLang, t } = useLanguage();
  const storedUser = getStoredUser();
  const villageId = storedUser?.villageId;

  const [profile, setProfile] = useState(null);
  const [village, setVillage] = useState(null);
  const [programs, setPrograms] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [activeTab, setActiveTab] = useState("programs"); // "programs" | "sms"
  const [activeCategory, setActiveCategory] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [statusBanner, setStatusBanner] = useState("");

  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const [feedbackProgram, setFeedbackProgram] = useState(null);

  const categories = useMemo(
    () => [
      { key: "ALL", label: t.catAll },
      { key: "SCHEME", label: t.catScheme },
      { key: "TOOL", label: t.catTool },
      { key: "TRAINING", label: t.catTraining },
      { key: "COLLABORATION", label: t.catCollaboration },
    ],
    [t]
  );

  const categoryBadges = useMemo(
    () => ({
      SCHEME: t.badgeScheme,
      TOOL: t.badgeTool,
      TRAINING: t.badgeTraining,
      COLLABORATION: t.badgeCollaboration,
      EVENT: t.badgeEvent,
    }),
    [t]
  );

  const formatDate = useCallback(
    (dateStr) => {
      if (!dateStr) return "";
      const parsed = new Date(dateStr);
      if (Number.isNaN(parsed.getTime())) return dateStr;
      return parsed.toLocaleString(uiLang === "hi" ? "hi-IN" : "en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    },
    [uiLang]
  );

  const loadWorkspace = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError("");

      const requests = [
        api.get("/api/farmers/me"),
        api.get("/api/notifications/my"),
        villageId
          ? api.get(`/api/information/village/${villageId}`)
          : Promise.resolve({ data: [] }),
        villageId
          ? api.get(`/api/villages/${villageId}`)
          : Promise.resolve({ data: null }),
      ];

      const [profileRes, notifRes, infoRes, villageRes] =
        await Promise.allSettled(requests);

      const failedParts = [];

      if (profileRes.status === "fulfilled" && profileRes.value?.data) {
        setProfile(profileRes.value.data);
      } else {
        failedParts.push(t.partProfile);
      }

      if (
        notifRes.status === "fulfilled" &&
        Array.isArray(notifRes.value?.data)
      ) {
        const sorted = [...notifRes.value.data].sort((a, b) => {
          const timeA = a.sentAt ? new Date(a.sentAt).getTime() : 0;
          const timeB = b.sentAt ? new Date(b.sentAt).getTime() : 0;
          return timeB - timeA;
        });
        setNotifications(sorted);
      } else {
        failedParts.push(t.smsAlertsLabel);
      }

      if (infoRes.status === "fulfilled" && Array.isArray(infoRes.value?.data)) {
        setPrograms(infoRes.value.data);
      } else {
        failedParts.push(t.tabPrograms);
      }

      if (villageRes.status === "fulfilled" && villageRes.value?.data) {
        setVillage(villageRes.value.data);
      }

      if (failedParts.length > 0) {
        setError(
          `${t.errLoadFarmerPrefix} ${failedParts.join(", ")}. ${t.errLoadFarmerSuffix}`
        );
      }

      setLoading(false);
      setRefreshing(false);
    },
    [
      villageId,
      t.partProfile,
      t.smsAlertsLabel,
      t.tabPrograms,
      t.errLoadFarmerPrefix,
      t.errLoadFarmerSuffix,
    ]
  );

  useEffect(() => {
    loadWorkspace(false);
  }, [loadWorkspace]);

  const filteredPrograms = useMemo(() => {
    if (activeCategory === "ALL") return programs;
    return programs.filter(
      (item) => (item.type || "SCHEME").toUpperCase() === activeCategory
    );
  }, [programs, activeCategory]);

  const displayName = profile?.name || storedUser?.name || t.farmerFallback;
  const displayPhone = profile?.phone || storedUser?.phone || "";
  const displayEmail = profile?.email || storedUser?.email || "";
  const displayLanguage = profile?.language || "Hindi";
  const displayVillage =
    profile?.villageName ||
    village?.name ||
    (villageId ? `${t.villageFallback} #${villageId}` : t.assignedVillageFallback);
  const displayDistrict = village?.district ? `, ${village.district}` : "";

  const handleProfileUpdated = (updated) => {
    setProfile(updated);
    if (storedUser) {
      saveSession({
        user: {
          ...storedUser,
          name: updated.name || storedUser.name,
          phone: updated.phone || storedUser.phone,
          email: updated.email ?? storedUser.email,
          language: updated.language || storedUser.language,
        },
      });
    }
    setStatusBanner(t.profileUpdated);
  };

  return (
    <div
      className={`flex min-h-dvh w-full flex-col bg-canvas pt-16 text-ink ${
        uiLang === "hi" ? "font-[family-name:var(--font-devanagari)]" : ""
      }`}
    >
      <Navbar />

      <main className="animate-fade-only flex w-full flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-10 2xl:px-14 2xl:py-10">
        {/* Editorial Farmer Workspace Header */}
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(20,20,19,0.03),0_8px_24px_rgba(20,20,19,0.03)] sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-ink/60" />
                <span className="truncate">
                  {displayVillage}
                  {displayDistrict}
                </span>
              </div>

              <h1 className="mt-2 truncate font-serif text-2xl font-normal tracking-tight text-ink sm:text-[38px] sm:leading-tight 2xl:text-[42px]">
                {displayName}
              </h1>

              <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                {displayPhone && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 py-1.5 font-medium text-ink/85 tabular-nums">
                    <Phone className="h-3.5 w-3.5 text-muted" />
                    +91 {displayPhone}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 py-1.5 font-medium text-ink/85">
                  <Globe className="h-3.5 w-3.5 text-muted" />
                  {displayLanguage}
                </span>
                {displayEmail && (
                  <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-lg border border-border bg-canvas px-3 py-1.5 text-ink/80">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-muted" />
                    <span className="truncate">{displayEmail}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Right: Live Summary Counters + Actions */}
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 lg:shrink-0">
              <div className="grid w-full grid-cols-2 divide-x divide-border rounded-xl border border-border bg-canvas py-2.5 sm:flex sm:w-auto sm:items-center">
                <div className="px-4 text-center sm:px-5">
                  <p className="text-xl font-semibold leading-none tabular-nums text-ink">
                    {programs.length}
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium text-muted">
                    {t.programsLabel}
                  </p>
                </div>
                <div className="px-4 text-center sm:px-5">
                  <p className="text-xl font-semibold leading-none tabular-nums text-ink">
                    {notifications.length}
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium text-muted">
                    {t.smsAlertsLabel}
                  </p>
                </div>
              </div>

              <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:items-center">
                <button
                  type="button"
                  onClick={() => loadWorkspace(true)}
                  disabled={refreshing}
                  className="inline-flex min-h-[44px] cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3.5 text-sm font-medium text-ink transition-colors hover:border-ink/40 hover:bg-canvas focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/20 disabled:opacity-60 sm:px-4"
                >
                  <RefreshCw
                    className={`h-4 w-4 shrink-0 text-muted ${
                      refreshing ? "animate-spin" : ""
                    }`}
                  />
                  <span className="truncate">{t.refresh}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setProfileDrawerOpen(true)}
                  className="inline-flex min-h-[44px] cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl bg-ink px-3.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-ink/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/20 sm:px-5"
                >
                  <UserPen className="h-4 w-4 shrink-0" />
                  <span className="truncate">{t.editProfile}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Status / Error Banners */}
        {statusBanner && (
          <div
            role="status"
            className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-verified/25 bg-verified-soft px-4 py-3 text-sm text-verified"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span className="font-medium">{statusBanner}</span>
            </div>
            <button
              type="button"
              aria-label={t.dismissStatus}
              onClick={() => setStatusBanner("")}
              className="shrink-0 cursor-pointer rounded-md p-1 text-verified/80 transition-colors hover:bg-verified/10 hover:text-verified"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50/85 px-4 py-3 text-sm text-red-800 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => loadWorkspace(true)}
              className="shrink-0 cursor-pointer self-start rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-800 transition-colors hover:bg-red-50 sm:self-auto"
            >
              {t.tryAgain}
            </button>
          </div>
        )}

        {/* Workspace Navigation & Category Filters */}
        <div className="mt-6 flex flex-col gap-3 border-b border-border/80 pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <div className="grid w-full grid-cols-2 rounded-xl border border-border bg-subtle p-1 sm:inline-flex sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab("programs")}
              className={`min-h-[40px] cursor-pointer touch-manipulation rounded-lg px-3 text-xs font-medium transition-all focus:outline-none sm:px-4 sm:text-sm ${
                activeTab === "programs"
                  ? "bg-surface text-ink shadow-xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              {t.tabPrograms} ({programs.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("sms")}
              className={`min-h-[40px] cursor-pointer touch-manipulation rounded-lg px-3 text-xs font-medium transition-all focus:outline-none sm:px-4 sm:text-sm ${
                activeTab === "sms"
                  ? "bg-surface text-ink shadow-xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              {t.tabSms} ({notifications.length})
            </button>
          </div>

          {activeTab === "programs" && (
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
              {categories.map((cat) => {
                const active = activeCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setActiveCategory(cat.key)}
                    className={`min-h-[36px] shrink-0 cursor-pointer touch-manipulation whitespace-nowrap rounded-full border px-3.5 text-xs font-medium transition-colors focus:outline-none sm:text-sm ${
                      active
                        ? "border-ink bg-ink text-white"
                        : "border-border bg-surface text-muted hover:border-ink/40 hover:text-ink"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Tab Content */}
        <div className="mt-6 flex-1">
          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-64 animate-pulse rounded-2xl border border-border bg-subtle"
                />
              ))}
            </div>
          ) : activeTab === "programs" ? (
            filteredPrograms.length === 0 ? (
              <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
                <p className="font-serif text-lg font-normal text-ink">
                  {t.emptyProgramsTitle} {displayVillage}
                </p>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-muted sm:text-sm">
                  {t.emptyProgramsDesc}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6 2xl:grid-cols-4">
                {filteredPrograms.map((item) => {
                  const typeKey = (item.type || "SCHEME").toUpperCase();
                  const typeLabel =
                    categoryBadges[typeKey] || item.type || t.badgeProgram;

                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(20,20,19,0.02)] transition-all hover:border-ink/25 hover:shadow-[0_6px_20px_rgba(20,20,19,0.04)] sm:p-6"
                    >
                      <div>
                        <div className="mb-4 flex items-center justify-between gap-2 text-xs">
                          <span className="rounded-md border border-border bg-canvas px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-muted">
                            {typeLabel}
                          </span>
                          <span className="inline-flex items-center gap-1 font-medium text-verified">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {t.verified}
                          </span>
                        </div>

                        <h2 className="text-[17px] font-semibold leading-snug text-ink">
                          {item.title}
                        </h2>
                        <p className="mt-2.5 text-sm leading-relaxed text-muted">
                          {item.description}
                        </p>

                        {(item.eligibility || item.deadline || item.location) && (
                          <dl className="mt-4 space-y-2 rounded-xl border border-border/75 bg-canvas/80 p-3.5 text-xs">
                            {item.eligibility && (
                              <div className="flex items-start gap-2">
                                <FileCheck2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink/65" />
                                <div className="leading-relaxed text-muted">
                                  <span className="font-medium text-ink">
                                    {t.eligibility}:{" "}
                                  </span>
                                  {item.eligibility}
                                </div>
                              </div>
                            )}
                            {item.location && (
                              <div className="flex items-start gap-2">
                                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink/65" />
                                <div className="leading-relaxed text-muted">
                                  <span className="font-medium text-ink">
                                    {t.location}:{" "}
                                  </span>
                                  {item.location}
                                </div>
                              </div>
                            )}
                            {item.deadline && (
                              <div className="flex items-start gap-2">
                                <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink/65" />
                                <div className="leading-relaxed text-muted">
                                  <span className="font-medium text-ink">
                                    {t.deadline}:{" "}
                                  </span>
                                  {item.deadline}
                                </div>
                              </div>
                            )}
                          </dl>
                        )}
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-4 text-xs">
                        <button
                          type="button"
                          onClick={() => setFeedbackProgram(item)}
                          className="inline-flex min-h-[36px] cursor-pointer touch-manipulation items-center gap-1.5 rounded-lg px-2 py-1 font-medium text-muted transition-colors hover:bg-canvas hover:text-ink"
                        >
                          <Flag className="h-3.5 w-3.5 shrink-0" />
                          <span>{t.reportFeedback}</span>
                        </button>

                        {isValidHttpUrl(item.officialSource) ? (
                          <a
                            href={item.officialSource}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[36px] shrink-0 touch-manipulation items-center gap-1 rounded-lg px-2.5 py-1 font-medium text-ink transition-colors hover:bg-canvas"
                          >
                            <span>{t.source}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : item.officialSource ? (
                          <span className="truncate text-muted">
                            {item.officialSource}
                          </span>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            )
          ) : notifications.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-border bg-canvas text-muted">
                <MessageSquare className="h-5 w-5" />
              </div>
              <p className="mt-3.5 font-serif text-lg font-normal text-ink">
                {t.emptySmsTitle}
              </p>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-muted sm:text-sm">
                {t.emptySmsDescPrefix} {displayPhone || t.yourNumberFallback}{" "}
                {t.emptySmsDescSuffix}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {notifications.map((notif) => {
                const statusUpper = (notif.deliveryStatus || "").toUpperCase();
                const isSent = statusUpper === "SENT";
                const notifTypeKey = (notif.informationType || "").toUpperCase();
                const notifTypeLabel =
                  categoryBadges[notifTypeKey] ||
                  notif.informationType ||
                  t.officialNotice;

                return (
                  <article
                    key={notif.id}
                    className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(20,20,19,0.02)] sm:p-6"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium ${
                            isSent
                              ? "border border-verified/20 bg-verified-soft text-verified"
                              : "border border-amber-200 bg-amber-50 text-amber-800"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isSent ? "bg-verified" : "bg-amber-600"
                            }`}
                          />
                          {isSent
                            ? t.smsSent
                            : notif.deliveryStatus || t.smsPending}
                          {notif.channel ? ` · ${notif.channel}` : ""}
                        </span>
                        <span className="tabular-nums text-muted">
                          {formatDate(notif.sentAt) || t.awaitingDelivery}
                        </span>
                      </div>

                      <h3 className="mt-3 text-base font-semibold leading-snug text-ink">
                        {notif.informationTitle ||
                          notif.title ||
                          t.villageAlert}
                      </h3>

                      {notif.informationDescription && (
                        <p className="mt-2.5 rounded-xl border border-border/75 bg-canvas px-3.5 py-3 text-sm leading-relaxed text-ink">
                          {notif.informationDescription}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border/80 pt-3 text-xs text-muted">
                      <span className="text-[11px] font-medium uppercase tracking-wider">
                        {notifTypeLabel}
                      </span>
                      {isValidHttpUrl(notif.officialSource) && (
                        <a
                          href={notif.officialSource}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-ink hover:underline"
                        >
                          <span>{t.officialSource}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <ProfileDrawer
        isOpen={profileDrawerOpen}
        onClose={() => setProfileDrawerOpen(false)}
        profile={profile || storedUser}
        onUpdated={handleProfileUpdated}
      />

      <FeedbackModal
        isOpen={Boolean(feedbackProgram)}
        onClose={() => setFeedbackProgram(null)}
        program={feedbackProgram}
        farmerId={profile?.farmerId || storedUser?.farmerId}
        onSubmitted={(msg) => setStatusBanner(msg)}
      />
    </div>
  );
}