import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  clearSession,
  getStoredToken,
  getStoredUser,
  isTokenExpired,
} from "../utils/authStorage";
import { resolveUiLang, setUiLang, TRANSLATIONS } from "../utils/translations";

export default function Navbar({ onBrandClick }) {
  const navigate = useNavigate();
  const token = getStoredToken();
  const user = getStoredUser();
  const isAuthenticated = Boolean(token && user && !isTokenExpired(token));

  const [uiLang, setUiLangState] = useState(() =>
    resolveUiLang(user?.language)
  );

  useEffect(() => {
    const handleExternalLangChange = () => {
      setUiLangState(resolveUiLang(getStoredUser()?.language));
    };
    window.addEventListener("kisansetu-lang-change", handleExternalLangChange);
    return () => {
      window.removeEventListener(
        "kisansetu-lang-change",
        handleExternalLangChange
      );
    };
  }, []);

  const handleLanguageSelect = (nextLang) => {
    setUiLang(nextLang);
    setUiLangState(nextLang);
    window.dispatchEvent(new Event("kisansetu-lang-change"));
  };

  const t = TRANSLATIONS[uiLang] || TRANSLATIONS.en;
  const dashboardPath = user?.role === "ADMIN" ? "/admin" : "/farmer";

  const handleLogout = () => {
    clearSession();
    navigate("/login", { replace: true });
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-50 h-16 w-full border-b border-border bg-canvas/95 backdrop-blur-md">
      <div className="flex h-full w-full items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          onClick={onBrandClick}
          className="inline-flex min-h-[44px] touch-manipulation items-center gap-2.5 rounded-lg text-ink transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink font-serif text-lg text-canvas">
            K
          </span>
          <span className="text-base font-semibold tracking-tight sm:text-[17px]">
            KisanSetu
          </span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          {/* Compact EN | हिं Language Switcher */}
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex h-9 items-center rounded-full border border-border bg-subtle p-0.5 text-xs font-medium"
          >
            <button
              type="button"
              onClick={() => handleLanguageSelect("en")}
              className={`h-full cursor-pointer rounded-full px-2.5 transition-colors ${
                uiLang === "en"
                  ? "bg-surface text-ink shadow-xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => handleLanguageSelect("hi")}
              className={`h-full cursor-pointer rounded-full px-2.5 font-[family-name:var(--font-devanagari)] transition-colors ${
                uiLang === "hi"
                  ? "bg-surface text-ink shadow-xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              हिं
            </button>
          </div>

          {isAuthenticated ? (
            <>
              <Link
                to={dashboardPath}
                className="inline-flex min-h-[44px] touch-manipulation items-center rounded-full px-3.5 text-sm font-medium text-ink transition-colors hover:bg-subtle sm:px-4"
              >
                {user.name || (user.role === "ADMIN" ? "Admin" : "Dashboard")}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[44px] cursor-pointer touch-manipulation items-center rounded-full border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-ink sm:px-5"
              >
                {t.logout}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex min-h-[44px] touch-manipulation items-center rounded-full px-3.5 text-sm font-medium text-muted transition-colors hover:text-ink sm:px-4"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex min-h-[44px] touch-manipulation items-center rounded-full bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover sm:px-5"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}