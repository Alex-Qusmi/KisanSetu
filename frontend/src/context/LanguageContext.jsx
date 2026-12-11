import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getStoredUser } from "../utils/authStorage";
import {
  resolveUiLang,
  setUiLang,
  TRANSLATIONS,
} from "../utils/translations";

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() =>
    resolveUiLang(getStoredUser()?.language)
  );

  // Keep <html lang="..."> synced for Devanagari rendering & accessibility
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Stay synced if another tab or legacy component updates localStorage
  useEffect(() => {
    const syncLang = () => {
      setLangState(resolveUiLang(getStoredUser()?.language));
    };
    window.addEventListener("storage", syncLang);
    window.addEventListener("kisansetu-lang-change", syncLang);
    return () => {
      window.removeEventListener("storage", syncLang);
      window.removeEventListener("kisansetu-lang-change", syncLang);
    };
  }, []);

  const setLang = useCallback((nextLang) => {
    if (nextLang !== "en" && nextLang !== "hi") return;
    setUiLang(nextLang);
    setLangState(nextLang);
    // Keep legacy listeners (like FarmerPage before migration) in sync
    window.dispatchEvent(new Event("kisansetu-lang-change"));
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "en" ? "hi" : "en");
  }, [lang, setLang]);

  // Safe fallback dictionary: missing Hindi key gracefully falls back to English
  const t = useMemo(() => {
    if (lang === "en") return TRANSLATIONS.en;
    return { ...TRANSLATIONS.en, ...TRANSLATIONS.hi };
  }, [lang]);

  const value = useMemo(
    () => ({ lang, setLang, toggleLang, t }),
    [lang, setLang, toggleLang, t]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}