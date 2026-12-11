import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import {
  clearSession,
  getStoredToken,
  getStoredUser,
  isTokenExpired,
} from "../utils/authStorage";
import { useLanguage } from "../context/LanguageContext";

export default function Navbar({ onBrandClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { lang, setLang, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const token = getStoredToken();
  const user = getStoredUser();
  const isAuthenticated = Boolean(token && user && !isTokenExpired(token));
  const dashboardPath = user?.role === "ADMIN" ? "/admin" : "/farmer";

  const isAuthRoute =
    location.pathname === "/login" || location.pathname === "/register";
  const isDashboardRoute =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/farmer");

  // Auto-close mobile drawer whenever route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    setMobileMenuOpen(false);
    clearSession();
    navigate("/login", { replace: true });
  };

  const brandContent = (
    <>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink font-serif text-lg text-canvas">
        K
      </span>
      <span className="whitespace-nowrap text-base font-semibold tracking-tight sm:text-[17px]">
        KisanSetu
      </span>
    </>
  );

  // Route-aware logo:
  // - On /login & /register: static non-clickable <div> (never discards form state)
  // - On /admin & /farmer: stays inside user's workspace instead of kicking to "/"
  // - On "/": resets Explorer back to Hero via onBrandClick
  const renderBrand = () => {
    if (isAuthRoute) {
      return (
        <div
          aria-label="KisanSetu"
          className="inline-flex min-h-[44px] shrink-0 select-none items-center gap-2.5 text-ink"
        >
          {brandContent}
        </div>
      );
    }

    const targetPath = isDashboardRoute && isAuthenticated ? dashboardPath : "/";

    return (
      <Link
        to={targetPath}
        onClick={targetPath === "/" ? onBrandClick : undefined}
        className="inline-flex min-h-[44px] shrink-0 touch-manipulation items-center gap-2.5 rounded-lg text-ink transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
      >
        {brandContent}
      </Link>
    );
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-50 w-full border-b border-border bg-canvas/95 backdrop-blur-md">
      <div className="flex h-16 w-full items-center justify-between gap-2 px-4 sm:px-6">
        {renderBrand()}

        {/* Right Controls: Language Pill (always visible) + Desktop Links + Mobile Toggle */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Compact EN | हिं Switcher */}
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex h-9 shrink-0 items-center rounded-full border border-border bg-subtle p-0.5 text-xs font-medium"
          >
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`h-full cursor-pointer rounded-full px-2.5 transition-colors ${
                lang === "en"
                  ? "bg-surface text-ink shadow-xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang("hi")}
              className={`h-full cursor-pointer rounded-full px-2.5 font-[family-name:var(--font-devanagari)] transition-colors ${
                lang === "hi"
                  ? "bg-surface text-ink shadow-xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              हिं
            </button>
          </div>

          {/* Desktop Navigation (hidden below md to prevent mobile overlap) */}
          <nav className="hidden items-center gap-2 md:flex">
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  className="inline-flex min-h-[44px] max-w-[180px] truncate touch-manipulation items-center rounded-full px-3.5 text-sm font-medium text-ink transition-colors hover:bg-subtle"
                >
                  <span className="truncate">
                    {user.name || (user.role === "ADMIN" ? t.admin : t.dashboard)}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex min-h-[44px] shrink-0 cursor-pointer touch-manipulation items-center rounded-full border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-ink"
                >
                  {t.logout}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`inline-flex min-h-[44px] shrink-0 touch-manipulation items-center rounded-full px-4 text-sm font-medium transition-colors ${
                    location.pathname === "/login"
                      ? "bg-subtle text-ink"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {t.login}
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-[44px] shrink-0 touch-manipulation items-center rounded-full bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  {t.register}
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Hamburger Button (< 768px) */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? t.closeMenu : t.openMenu}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-lg border border-border bg-surface text-ink transition-colors hover:bg-subtle md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Panel */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-canvas px-4 py-3 shadow-md md:hidden">
          <nav className="flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] w-full items-center rounded-xl px-3.5 text-sm font-medium text-ink transition-colors hover:bg-subtle"
                >
                  {user.name || (user.role === "ADMIN" ? t.admin : t.dashboard)}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-ink"
                >
                  {t.logout}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onBrandClick?.();
                  }}
                  className={`flex min-h-[44px] w-full items-center rounded-xl px-3.5 text-sm font-medium transition-colors ${
                    location.pathname === "/"
                      ? "bg-subtle text-ink"
                      : "text-muted hover:bg-subtle hover:text-ink"
                  }`}
                >
                  {t.home}
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex min-h-[44px] w-full items-center rounded-xl px-3.5 text-sm font-medium transition-colors ${
                    location.pathname === "/login"
                      ? "bg-subtle text-ink"
                      : "text-muted hover:bg-subtle hover:text-ink"
                  }`}
                >
                  {t.login}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  {t.register}
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}