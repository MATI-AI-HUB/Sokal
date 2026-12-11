import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type SupportedLanguage = "bn" | "en";

type LanguageContextValue = {
  language: SupportedLanguage;
  setLanguage: (language: SupportedLanguage) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>("bn");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("dsai:language");
      if (stored === "bn" || stored === "en") setLanguageState(stored);
    } catch {
      // Local storage unavailable
    }
  }, []);

  const setLanguage = (next: SupportedLanguage) => {
    setLanguageState(next);
    try {
      localStorage.setItem("dsai:language", next);
    } catch {
      // Local storage write ignored
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = next;
    }
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within a LanguageProvider");
  return ctx;
}
