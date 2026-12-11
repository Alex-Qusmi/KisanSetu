import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Flag,
  Globe,
  MapPin,
  MessageSquareWarning,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  Users,
  X,
} from "lucide-react";
import Navbar from "../components/Navbar";
import ProgramFormModal from "../components/ProgramFormModal";
import api from "../api/axiosInstance";
import { useLanguage } from "../context/LanguageContext";

function translateCategory(type, t) {
  switch ((type || "SCHEME").toUpperCase()) {
    case "SCHEME":
      return t.badgeScheme;
    case "TOOL":
      return t.badgeTool;
    case "TRAINING":
      return t.badgeTraining;
    case "COLLABORATION":
      return t.badgeCollaboration;
    default:
      return type || t.badgeProgram;
  }
}

function translateStatus(status, t) {
  switch ((status || "DRAFT").toUpperCase()) {
    case "PUBLISHED":
      return t.statusPublished;
    case "VERIFIED":
      return t.statusVerified;
    default:
      return t.statusDraft;
  }
}

export default function AdminPage() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("programs");

  const [programs, setPrograms] = useState([]);
  const [villages, setVillages] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);

  const [selectedVillageId, setSelectedVillageId] = useState("");
  const [villageFarmers, setVillageFarmers] = useState([]);
  const [farmersLoading, setFarmersLoading] = useState(false);

  const [newVillage, setNewVillage] = useState({
    name: "",
    district: "",
    state: "Uttarakhand",
    pincode: "",
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [statusBanner, setStatusBanner] = useState("");

  const [programModalOpen, setProgramModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState(null);

  const loadAdminData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError("");

      const [infoRes, villageRes, fbRes] = await Promise.allSettled([
        api.get("/api/information"),
        api.get("/api/villages"),
        api.get("/api/feedback"),
      ]);

      const failed = [];

      if (infoRes.status === "fulfilled" && Array.isArray(infoRes.value?.data)) {
        setPrograms(infoRes.value.data);
      } else {
        failed.push(t.programsLabel);
      }

      if (
        villageRes.status === "fulfilled" &&
        Array.isArray(villageRes.value?.data)
      ) {
        setVillages(villageRes.value.data);
        setSelectedVillageId((prev) => {
          if (
            prev &&
            villageRes.value.data.some((v) => String(v.id) === String(prev))
          ) {
            return prev;
          }
          return villageRes.value.data[0]?.id
            ? String(villageRes.value.data[0].id)
            : "";
        });
      } else {
        failed.push(t.kpiVillages);
      }

      if (fbRes.status === "fulfilled" && Array.isArray(fbRes.value?.data)) {
        setFeedbackList(fbRes.value.data);
      } else {
        failed.push(t.tabAdminFeedback);
      }

      if (failed.length > 0) {
        setError(
          `${t.errLoadAdminPrefix} ${failed.join(", ")}. ${t.errLoadAdminSuffix}`
        );
      }

      setLoading(false);
      setRefreshing(false);
    },
    [
      t.programsLabel,
      t.kpiVillages,
      t.tabAdminFeedback,
      t.errLoadAdminPrefix,
      t.errLoadAdminSuffix,
    ]
  );

  useEffect(() => {
    loadAdminData(false);
  }, [loadAdminData]);

  useEffect(() => {
    if (!selectedVillageId) {
      setVillageFarmers([]);
      return;
    }
    let active = true;
    setFarmersLoading(true);
    api
      .get(`/api/farmers/village/${selectedVillageId}`)
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setVillageFarmers(res.data);
        }
      })
      .catch(() => {
        if (active) setVillageFarmers([]);
      })
      .finally(() => {
        if (active) setFarmersLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedVillageId]);

  const publishedPrograms = useMemo(
    () =>
      programs.filter((p) => (p.status || "").toUpperCase() === "PUBLISHED"),
    [programs]
  );

  const pendingCount = useMemo(
    () =>
      programs.filter((p) => (p.status || "").toUpperCase() !== "PUBLISHED")
        .length,
    [programs]
  );

  const selectedVillage = useMemo(
    () =>
      villages.find((v) => String(v.id) === String(selectedVillageId)) || null,
    [villages, selectedVillageId]
  );

  const isVillageFormValid =
    newVillage.name.trim().length >= 2 &&
    newVillage.district.trim().length >= 2 &&
    newVillage.state.trim().length >= 2 &&
    /^[0-9]{6}$/.test(newVillage.pincode.trim());

  const tabs = [
    {
      key: "programs",
      label: t.tabAdminPrograms,
      count: programs.length,
    },
    {
      key: "sms",
      label: t.tabAdminSms,
      count: publishedPrograms.length,
    },
    {
      key: "villages",
      label: t.tabAdminVillages,
      count: villages.length,
    },
    {
      key: "feedback",
      label: t.tabAdminFeedback,
      count: feedbackList.length,
    },
  ];

  const handleStatusAction = async (id, action) => {
    setBusyId(`${action}-${id}`);
    setError("");
    try {
      await api.put(`/api/information/${id}/${action}`);
      setStatusBanner(action === "verify" ? t.msgVerified : t.msgPublished);
      await loadAdminData(true);
    } catch (err) {
      setError(err.response?.data?.message || t.errActionProgram);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteProgram = async (id) => {
    if (!window.confirm(t.confirmDeleteProgram)) return;
    setBusyId(`del-prog-${id}`);
    setError("");
    try {
      await api.delete(`/api/information/${id}`);
      setStatusBanner(t.msgProgramDeleted);
      await loadAdminData(true);
    } catch (err) {
      setError(err.response?.data?.message || t.errDeleteProgram);
    } finally {
      setBusyId(null);
    }
  };

  const handleSendSms = async (program) => {
    setBusyId(`sms-${program.id}`);
    setError("");
    try {
      const { data } = await api.post(
        `/api/notifications/send-to-village/${program.id}`
      );
      const count = Array.isArray(data) ? data.length : null;
      setStatusBanner(
        count !== null
          ? `${t.msgSmsSentPrefix} "${program.title}" (${count} ${t.msgSmsSentLogged}).`
          : `${t.msgSmsSentPrefix} "${program.title}".`
      );
    } catch (err) {
      setError(err.response?.data?.message || t.errDispatchSms);
    } finally {
      setBusyId(null);
    }
  };

  const handleAddVillage = async (e) => {
    e.preventDefault();
    if (!isVillageFormValid || busyId === "add-village") return;

    setBusyId("add-village");
    setError("");
    try {
      const { data } = await api.post("/api/villages", {
        name: newVillage.name.trim(),
        district: newVillage.district.trim(),
        state: newVillage.state.trim(),
        pincode: newVillage.pincode.trim(),
      });
      setNewVillage({
        name: "",
        district: "",
        state: "Uttarakhand",
        pincode: "",
      });
      if (data?.id) {
        setSelectedVillageId(String(data.id));
      }
      setStatusBanner(t.msgVillageAdded);
      await loadAdminData(true);
    } catch (err) {
      setError(err.response?.data?.message || t.errAddVillage);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteVillage = async (id) => {
    if (!window.confirm(t.confirmDeleteVillage)) return;
    setBusyId(`del-vil-${id}`);
    setError("");
    try {
      await api.delete(`/api/villages/${id}`);
      setStatusBanner(t.msgVillageDeleted);
      await loadAdminData(true);
    } catch (err) {
      setError(err.response?.data?.message || t.errDeleteVillage);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteFeedback = async (id) => {
    setBusyId(`del-fb-${id}`);
    setError("");
    try {
      await api.delete(`/api/feedback/${id}`);
      setFeedbackList((prev) => prev.filter((f) => f.id !== id));
      setStatusBanner(t.msgFeedbackResolved);
    } catch (err) {
      setError(err.response?.data?.message || t.errDeleteFeedback);
    } finally {
      setBusyId(null);
    }
  };

  const inputClass =
    "min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3.5 text-base text-ink outline-none transition-all placeholder:text-muted/60 focus:border-ink focus:bg-surface focus:ring-2 focus:ring-ink/10 sm:text-sm";

  return (
    <div className="flex min-h-dvh w-full flex-col bg-canvas pt-16 text-ink">
      <Navbar />

      <main className="animate-fade-only flex w-full flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-10 2xl:px-14 2xl:py-10">
        {/* Editorial Admin Header */}
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(20,20,19,0.03),0_8px_24px_rgba(20,20,19,0.03)] sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="font-serif text-2xl font-normal tracking-tight text-ink sm:text-[38px] sm:leading-tight">
                {t.adminTitle}
              </h1>
              <p className="mt-2 text-sm text-muted">{t.adminSubtitle}</p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 lg:shrink-0">
              <div className="grid w-full grid-cols-4 divide-x divide-border rounded-xl border border-border bg-canvas py-2.5 sm:w-auto sm:flex sm:items-center">
                <div className="px-2 text-center sm:px-4">
                  <p className="text-base font-semibold leading-none tabular-nums text-ink sm:text-lg">
                    {publishedPrograms.length}
                  </p>
                  <p className="mt-1.5 truncate text-[11px] font-medium text-muted">
                    {t.kpiLive}
                  </p>
                </div>
                <div className="px-2 text-center sm:px-4">
                  <p className="text-base font-semibold leading-none tabular-nums text-ink sm:text-lg">
                    {pendingCount}
                  </p>
                  <p className="mt-1.5 truncate text-[11px] font-medium text-muted">
                    {t.kpiPending}
                  </p>
                </div>
                <div className="px-2 text-center sm:px-4">
                  <p className="text-base font-semibold leading-none tabular-nums text-ink sm:text-lg">
                    {villages.length}
                  </p>
                  <p className="mt-1.5 truncate text-[11px] font-medium text-muted">
                    {t.kpiVillages}
                  </p>
                </div>
                <div className="px-2 text-center sm:px-4">
                  <p className="text-base font-semibold leading-none tabular-nums text-ink sm:text-lg">
                    {feedbackList.length}
                  </p>
                  <p className="mt-1.5 truncate text-[11px] font-medium text-muted">
                    {t.kpiReports}
                  </p>
                </div>
              </div>

              <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:items-center">
                <button
                  type="button"
                  onClick={() => loadAdminData(true)}
                  disabled={refreshing}
                  className="inline-flex min-h-[44px] cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3.5 text-sm font-medium text-ink transition-colors hover:border-ink/40 hover:bg-canvas disabled:opacity-60 sm:px-4"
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
                  onClick={() => {
                    setEditingProgram(null);
                    setProgramModalOpen(true);
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl bg-accent px-3.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-accent-hover sm:px-5"
                >
                  <Plus className="h-4 w-4 shrink-0" />
                  <span className="truncate">{t.addProgram}</span>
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
            className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50/85 px-4 py-3 text-sm text-red-800"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              aria-label={t.dismissError}
              onClick={() => setError("")}
              className="shrink-0 cursor-pointer rounded-md p-1 text-red-700/80 transition-colors hover:bg-red-100 hover:text-red-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Workspace Navigation Tabs (Horizontally scrollable on mobile, wrapped on desktop) */}
        <div className="mt-6 -mx-4 flex gap-2 overflow-x-auto border-b border-border/80 px-4 pb-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex min-h-[40px] shrink-0 cursor-pointer touch-manipulation items-center gap-2 whitespace-nowrap rounded-xl border px-4 text-xs font-medium transition-all focus:outline-none sm:text-sm ${
                  active
                    ? "border-ink bg-ink text-white shadow-xs"
                    : "border-border bg-surface text-muted hover:border-ink/40 hover:text-ink"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
                    active ? "bg-white/15 text-white" : "bg-canvas text-muted"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="mt-6 flex-1">
          {loading ? (
            <div className="h-64 animate-pulse rounded-2xl border border-border bg-subtle" />
          ) : activeTab === "programs" ? (
            /* TAB 1: Programs & Verification */
            <div className="w-full overflow-x-auto rounded-2xl border border-border bg-surface shadow-[0_1px_2px_rgba(20,20,19,0.02)]">
              {programs.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <p className="font-serif text-lg font-normal text-ink">
                    {t.emptyAdminProgramsTitle}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {t.emptyAdminProgramsDesc}
                  </p>
                </div>
              ) : (
                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-canvas text-xs uppercase tracking-wider text-muted">
                      <th className="px-5 py-3.5 font-medium">{t.colProgram}</th>
                      <th className="px-5 py-3.5 font-medium">{t.colVillage}</th>
                      <th className="px-5 py-3.5 font-medium">{t.colCategory}</th>
                      <th className="px-5 py-3.5 font-medium">{t.colStatus}</th>
                      <th className="px-5 py-3.5 text-right font-medium">
                        {t.colActions}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {programs.map((item) => {
                      const status = (item.status || "DRAFT").toUpperCase();
                      return (
                        <tr
                          key={item.id}
                          className="transition-colors hover:bg-canvas/60"
                        >
                          <td className="px-5 py-4">
                            <p className="font-medium text-ink">{item.title}</p>
                            <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-muted">
                              {item.description}
                            </p>
                          </td>
                          <td className="px-5 py-4 text-muted">
                            {item.village?.name || "—"}
                          </td>
                          <td className="px-5 py-4">
                            <span className="rounded-md border border-border bg-canvas px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-muted">
                              {translateCategory(item.type, t)}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                                status === "PUBLISHED"
                                  ? "border border-verified/20 bg-verified-soft text-verified"
                                  : status === "VERIFIED"
                                  ? "border border-amber-200 bg-amber-50 text-amber-800"
                                  : "border border-border bg-canvas text-muted"
                              }`}
                            >
                              {status === "PUBLISHED" && (
                                <CheckCircle2 className="h-3 w-3" />
                              )}
                              {translateStatus(status, t)}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
                              {status === "DRAFT" && (
                                <button
                                  type="button"
                                  disabled={busyId === `verify-${item.id}`}
                                  onClick={() =>
                                    handleStatusAction(item.id, "verify")
                                  }
                                  className="min-h-[36px] cursor-pointer rounded-xl border border-ink bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:bg-ink hover:text-white disabled:opacity-50"
                                >
                                  {t.btnVerify}
                                </button>
                              )}
                              {status === "VERIFIED" && (
                                <button
                                  type="button"
                                  disabled={busyId === `publish-${item.id}`}
                                  onClick={() =>
                                    handleStatusAction(item.id, "publish")
                                  }
                                  className="min-h-[36px] cursor-pointer rounded-xl bg-verified px-3.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                                >
                                  {t.btnPublish}
                                </button>
                              )}
                              <button
                                type="button"
                                title={t.editProgram}
                                aria-label={t.editProgram}
                                onClick={() => {
                                  setEditingProgram(item);
                                  setProgramModalOpen(true);
                                }}
                                className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-xl border border-border bg-surface text-muted transition-colors hover:border-ink/40 hover:text-ink"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                title={t.deleteProgram}
                                aria-label={t.deleteProgram}
                                disabled={busyId === `del-prog-${item.id}`}
                                onClick={() => handleDeleteProgram(item.id)}
                                className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-xl border border-border bg-surface text-muted transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          ) : activeTab === "sms" ? (
            /* TAB 2: Send Village SMS */
            publishedPrograms.length === 0 ? (
              <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
                <p className="font-serif text-lg font-normal text-ink">
                  {t.emptyAdminSmsTitle}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {t.emptyAdminSmsDesc}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {publishedPrograms.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-[0_1px_2px_rgba(20,20,19,0.02)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="rounded-md border border-border bg-canvas px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-muted">
                          {translateCategory(item.type, t)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-verified">
                          <MapPin className="h-3.5 w-3.5" />
                          {item.village?.name || t.villageFallback}
                        </span>
                      </div>
                      <h2 className="mt-3.5 text-base font-semibold leading-snug text-ink">
                        {item.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {item.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={busyId === `sms-${item.id}`}
                      onClick={() => handleSendSms(item)}
                      className="mt-6 inline-flex min-h-[44px] w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-accent-hover disabled:opacity-60"
                    >
                      <Send className="h-4 w-4 shrink-0" />
                      <span className="truncate">
                        {busyId === `sms-${item.id}`
                          ? t.sendingSms
                          : `${t.sendSmsTo} ${item.village?.name || t.villageFallback}`}
                      </span>
                    </button>
                  </article>
                ))}
              </div>
            )
          ) : activeTab === "villages" ? (
            /* TAB 3: Villages & Farmers */
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Add Village Form */}
              <form
                onSubmit={handleAddVillage}
                noValidate
                className="self-start rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(20,20,19,0.02)] sm:p-6"
              >
                <h2 className="font-serif text-2xl font-normal text-ink">
                  {t.addVillageTitle}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {t.addVillageSubtitle}
                </p>

                <div className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="village-name"
                      className="mb-1.5 block text-xs font-medium text-ink"
                    >
                      {t.villageNameLabel}{" "}
                      <span className="text-muted/70" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="village-name"
                      type="text"
                      required
                      placeholder={t.villageNamePlaceholder}
                      value={newVillage.name}
                      onChange={(e) =>
                        setNewVillage((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="village-district"
                      className="mb-1.5 block text-xs font-medium text-ink"
                    >
                      {t.districtLabel}{" "}
                      <span className="text-muted/70" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="village-district"
                      type="text"
                      required
                      placeholder={t.districtPlaceholder}
                      value={newVillage.district}
                      onChange={(e) =>
                        setNewVillage((prev) => ({
                          ...prev,
                          district: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="village-state"
                        className="mb-1.5 block text-xs font-medium text-ink"
                      >
                        {t.stateLabel}{" "}
                        <span className="text-muted/70" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        id="village-state"
                        type="text"
                        required
                        placeholder="Uttarakhand"
                        value={newVillage.state}
                        onChange={(e) =>
                          setNewVillage((prev) => ({
                            ...prev,
                            state: e.target.value,
                          }))
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label
                          htmlFor="village-pincode"
                          className="block text-xs font-medium text-ink"
                        >
                          {t.pincodeLabel}{" "}
                          <span className="text-muted/70" aria-hidden="true">
                            *
                          </span>
                        </label>
                        <span className="text-[11px] tabular-nums text-muted">
                          {newVillage.pincode.length}/6
                        </span>
                      </div>
                      <input
                        id="village-pincode"
                        type="text"
                        inputMode="numeric"
                        required
                        maxLength={6}
                        placeholder="263138"
                        value={newVillage.pincode}
                        onChange={(e) =>
                          setNewVillage((prev) => ({
                            ...prev,
                            pincode: e.target.value
                              .replace(/\D/g, "")
                              .slice(0, 6),
                          }))
                        }
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={!isVillageFormValid || busyId === "add-village"}
                    className="mt-1 min-h-[44px] w-full cursor-pointer rounded-xl bg-ink text-sm font-medium text-white shadow-xs transition-all hover:bg-ink/90 disabled:cursor-not-allowed disabled:bg-ink/20 disabled:text-ink/45 disabled:shadow-none"
                  >
                    {busyId === "add-village" ? t.addingBtn : t.addVillageBtn}
                  </button>
                </div>
              </form>

              {/* Villages Directory + Farmers Inspector */}
              <div className="space-y-5 lg:col-span-2">
                <div className="rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(20,20,19,0.02)] sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-semibold text-ink">
                      {t.registeredVillages} ({villages.length})
                    </h2>
                    <span className="text-xs text-muted">
                      {t.selectVillageHint}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {villages.map((v) => {
                      const selected = String(v.id) === String(selectedVillageId);
                      return (
                        <div
                          key={v.id}
                          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                            selected
                              ? "border-ink bg-ink text-white"
                              : "border-border bg-canvas text-ink hover:border-ink/40"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedVillageId(String(v.id))}
                            className="cursor-pointer text-left"
                          >
                            <span>{v.name}</span>
                            {v.district && (
                              <span
                                className={
                                  selected ? "text-white/75" : "text-muted"
                                }
                              >
                                {" "}
                                · {v.district}
                              </span>
                            )}
                            {v.pincode && (
                              <span
                                className={`ml-1.5 tabular-nums ${
                                  selected ? "text-white/65" : "text-muted/80"
                                }`}
                              >
                                ({v.pincode})
                              </span>
                            )}
                          </button>
                          <button
                            type="button"
                            title={`${t.deleteProgram}: ${v.name}`}
                            aria-label={`${t.deleteProgram}: ${v.name}`}
                            onClick={() => handleDeleteVillage(v.id)}
                            className="cursor-pointer rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(20,20,19,0.02)] sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-4">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted" />
                      <h3 className="text-base font-semibold text-ink">
                        {selectedVillage
                          ? `${t.farmersIn} ${selectedVillage.name}`
                          : t.farmersInSelected}{" "}
                        ({villageFarmers.length})
                      </h3>
                    </div>
                    {selectedVillage && (
                      <span className="text-xs text-muted">
                        {[
                          selectedVillage.district,
                          selectedVillage.state,
                          selectedVillage.pincode,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    )}
                  </div>

                  {farmersLoading ? (
                    <p className="mt-4 text-sm text-muted">
                      {t.loadingFarmers}
                    </p>
                  ) : villageFarmers.length === 0 ? (
                    <p className="mt-4 text-sm text-muted">
                      {t.noFarmersInVillage}
                    </p>
                  ) : (
                    <div className="mt-2 divide-y divide-border">
                      {villageFarmers.map((f) => (
                        <div
                          key={f.id || f.farmerId}
                          className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm"
                        >
                          <div>
                            <p className="font-medium text-ink">{f.name}</p>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted">
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Phone className="h-3 w-3" />
                                +91 {f.phone}
                              </span>
                              {f.language && (
                                <span className="inline-flex items-center gap-1">
                                  <Globe className="h-3 w-3" />
                                  {f.language}
                                </span>
                              )}
                            </div>
                          </div>
                          {f.email && (
                            <span className="rounded-lg border border-border bg-canvas px-2.5 py-1 text-xs text-muted">
                              {f.email}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* TAB 4: Feedback Moderation */
            feedbackList.length === 0 ? (
              <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-border bg-canvas text-muted">
                  <MessageSquareWarning className="h-5 w-5" />
                </div>
                <p className="mt-3.5 font-serif text-lg font-normal text-ink">
                  {t.emptyFeedbackTitle}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {t.emptyFeedbackDesc}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {feedbackList.map((fb) => (
                  <article
                    key={fb.id}
                    className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(20,20,19,0.02)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-2.5 py-1 text-xs font-medium text-ink">
                          <Flag className="h-3 w-3 text-accent" />
                          {fb.response || t.farmerReport}
                        </span>
                        <button
                          type="button"
                          disabled={busyId === `del-fb-${fb.id}`}
                          onClick={() => handleDeleteFeedback(fb.id)}
                          className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-xs font-medium text-muted transition-colors hover:border-verified hover:bg-verified-soft hover:text-verified"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{t.btnResolve}</span>
                        </button>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-ink">
                        {fb.comment || t.noCommentProvided}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/80 pt-3 text-xs text-muted">
                      <span>
                        {t.farmerLabel}:{" "}
                        <strong className="font-medium text-ink">
                          {fb.farmer?.name || `ID #${fb.farmer?.id || "—"}`}
                        </strong>
                      </span>
                      <span>
                        {t.programLabel}:{" "}
                        <strong className="font-medium text-ink">
                          {fb.information?.title ||
                            `ID #${fb.information?.id || "—"}`}
                        </strong>
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )
          )}
        </div>
      </main>

      <ProgramFormModal
        isOpen={programModalOpen}
        onClose={() => setProgramModalOpen(false)}
        program={editingProgram}
        villages={villages}
        onSaved={(msg) => {
          setStatusBanner(msg);
          loadAdminData(true);
        }}
      />
    </div>
  );
}