import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import Navbar from "../components/Navbar";
import api from "../api/axiosInstance";
import { FALLBACK_PROGRAMS } from "../data/demoItems";
import { useLanguage } from "../context/LanguageContext";

const CATEGORY_KEYS = [
  { key: "ALL", labelKey: "catAll" },
  { key: "SCHEME", labelKey: "catScheme" },
  { key: "TOOL", labelKey: "catTool" },
  { key: "TRAINING", labelKey: "catTraining" },
  { key: "COLLABORATION", labelKey: "catCollaboration" },
];

function getCategoryBadge(type, t, fallback) {
  switch ((type || "").toUpperCase()) {
    case "SCHEME":
      return t.badgeScheme;
    case "TOOL":
      return t.badgeTool;
    case "TRAINING":
      return t.badgeTraining;
    case "COLLABORATION":
      return t.badgeCollaboration;
    default:
      return fallback || t.badgeProgram;
  }
}

export default function HomePage() {
  const { t } = useLanguage();
  const [view, setView] = useState("hero"); // "hero" | "explorer"
  const [villages, setVillages] = useState([]);
  const [selectedVillageId, setSelectedVillageId] = useState("");
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [items, setItems] = useState(FALLBACK_PROGRAMS);
  const [loading, setLoading] = useState(false);

  // Fetch actual villages from backend
  useEffect(() => {
    let active = true;
    api
      .get("/api/villages")
      .then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setVillages(res.data);
        }
      })
      .catch(() => {
        // Keep fallback programs quietly if backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  // Fetch actual published programs whenever a village is chosen
  useEffect(() => {
    if (!selectedVillageId) {
      setItems(FALLBACK_PROGRAMS);
      return;
    }

    let active = true;
    setLoading(true);
    api
      .get(`/api/information/village/${selectedVillageId}`)
      .then((res) => {
        if (!active) return;
        const published = Array.isArray(res.data) ? res.data : [];
        if (published.length > 0) {
          setItems(
            published.map((info) => ({
              id: info.id,
              type: (info.type || "SCHEME").toUpperCase(),
              categoryLabel: info.type || "Program",
              title: info.title,
              description: info.description,
              villageName: info.village?.name || t.selectedVillage,
              officialSource: info.officialSource || "",
              sourceLabel: info.officialSource || t.verifiedOfficial,
            }))
          );
        } else {
          setItems([]);
        }
      })
      .catch(() => {
        if (active) setItems(FALLBACK_PROGRAMS);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedVillageId, t.selectedVillage, t.verifiedOfficial]);

  const filteredItems = useMemo(() => {
    if (activeCategory === "ALL") return items;
    return items.filter((item) => item.type === activeCategory);
  }, [items, activeCategory]);

  const openExplorer = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setView("explorer");
  };

  const openHero = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setView("hero");
  };

  return (
    <div className="flex min-h-dvh w-full flex-col bg-canvas pt-16 text-ink">
      <Navbar onBrandClick={openHero} />

      {view === "hero" ? (
        /* VIEW 1: Full-Viewport Fluid Hero */
        <main
          key="hero-view"
          className="animate-fade-only flex w-full flex-1 flex-col items-center justify-center px-5 py-12 text-center sm:px-10 lg:px-16 xl:px-24"
        >
          <h1
            style={{ fontSize: "clamp(2.2rem, 5.4vw, 6rem)" }}
            className="max-w-[20ch] font-serif font-normal leading-[1.08] tracking-tight text-ink"
          >
            {t.heroTitle}
          </h1>

          <p
            style={{ fontSize: "clamp(0.85rem, 0.95vw, 1.05rem)" }}
            className="mt-5 max-w-xl leading-relaxed text-muted 2xl:max-w-2xl"
          >
            {t.heroSubtitle}
          </p>

          <div className="mt-9 flex justify-center">
            <button
              type="button"
              onClick={openExplorer}
              className="inline-flex min-h-[48px] cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full bg-accent px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:text-[15px] 2xl:min-h-[56px] 2xl:px-10 2xl:text-lg"
            >
              {t.getStarted}
              <ArrowRight className="h-4 w-4 2xl:h-5 2xl:w-5" />
            </button>
          </div>
        </main>
      ) : (
        /* VIEW 2: Full-Width Edge-to-Edge Programs Explorer */
        <main
          key="explorer-view"
          className="animate-fade-only flex w-full flex-1 flex-col justify-between px-4 py-8 sm:px-6 sm:py-10 lg:px-10 2xl:px-14 2xl:py-12"
        >
          <div>
            {/* Top Bar: Back + Heading + Village Filter */}
            <div className="flex flex-col gap-5 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <button
                  type="button"
                  onClick={openHero}
                  className="mb-3 inline-flex min-h-[40px] cursor-pointer touch-manipulation items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-ink 2xl:text-sm"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {t.back}
                </button>
                <h2 className="font-serif text-3xl font-normal tracking-tight text-ink sm:text-4xl 2xl:text-5xl">
                  {t.explorerTitle}
                </h2>
                <p className="mt-1 text-xs text-muted sm:text-sm 2xl:text-base">
                  {t.explorerSubtitle}
                </p>
              </div>

              {villages.length > 0 && (
                <div className="w-full sm:w-auto">
                  <select
                    aria-label={t.filterByVillage}
                    value={selectedVillageId}
                    onChange={(e) => {
                      setSelectedVillageId(e.target.value);
                      setActiveCategory("ALL");
                    }}
                    className="min-h-[44px] w-full touch-manipulation rounded-lg border border-border bg-surface px-4 py-2 text-base text-ink outline-none focus:border-ink sm:min-w-[260px] sm:text-sm 2xl:text-base"
                  >
                    <option value="">{t.allFeaturedVillages}</option>
                    {villages.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                        {v.district ? `, ${v.district}` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Touch-Friendly Category Filter Chips */}
            <div className="mt-6 flex flex-wrap gap-2">
              {CATEGORY_KEYS.map((cat) => {
                const active = activeCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setActiveCategory(cat.key)}
                    className={`min-h-[40px] cursor-pointer touch-manipulation rounded-full border px-4 text-xs font-medium transition-colors sm:text-sm 2xl:min-h-[44px] 2xl:px-5 2xl:text-base ${
                      active
                        ? "border-ink bg-ink text-canvas"
                        : "border-border bg-surface text-muted hover:border-ink/40 hover:text-ink"
                    }`}
                  >
                    {t[cat.labelKey]}
                  </button>
                );
              })}
            </div>

            {/* Full-Width Responsive Grid */}
            <div className="mt-7">
              {loading ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:gap-6 2xl:gap-8">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-60 animate-pulse rounded-xl border border-border bg-subtle"
                    />
                  ))}
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="rounded-xl border border-border bg-surface px-6 py-14 text-center">
                  <p className="text-sm font-medium text-ink 2xl:text-base">
                    {t.homeEmptyTitle}
                  </p>
                  <p className="mt-1 text-xs text-muted 2xl:text-sm">
                    {t.homeEmptyDesc}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:gap-6 2xl:gap-8">
                  {filteredItems.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-xl border border-border bg-surface p-6 transition-colors hover:border-ink/30 2xl:p-7"
                    >
                      <div>
                        <div className="mb-4 flex items-center justify-between text-xs 2xl:text-sm">
                          <span className="font-medium text-muted">
                            {getCategoryBadge(item.type, t, item.categoryLabel)}
                          </span>
                          <span className="inline-flex items-center gap-1 font-medium text-verified">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {t.verified}
                          </span>
                        </div>

                        <h3 className="text-[17px] font-semibold leading-snug text-ink 2xl:text-xl">
                          {item.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-muted 2xl:text-base">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-muted 2xl:text-sm">
                        <span>{item.villageName}</span>
                        {item.officialSource &&
                        item.officialSource.startsWith("http") ? (
                          <a
                            href={item.officialSource}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[36px] touch-manipulation items-center gap-1 font-medium text-ink hover:underline"
                          >
                            {t.source}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span>{item.sourceLabel}</span>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Full-Width Bottom SMS Registration Prompt */}
          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-subtle/70 px-6 py-5 sm:flex-row sm:items-center 2xl:px-8 2xl:py-6">
            <div>
              <p className="text-sm font-semibold text-ink 2xl:text-base">
                {t.ctaSmsTitle}
              </p>
              <p className="mt-0.5 text-xs text-muted sm:text-sm 2xl:text-base">
                {t.ctaSmsDesc}
              </p>
            </div>
            <Link
              to="/register"
              className="inline-flex min-h-[44px] w-full shrink-0 touch-manipulation items-center justify-center gap-1.5 rounded-full bg-ink px-6 text-sm font-medium text-canvas transition-opacity hover:opacity-90 sm:w-auto 2xl:px-7 2xl:text-base"
            >
              {t.registerFree}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </main>
      )}
    </div>
  );
}