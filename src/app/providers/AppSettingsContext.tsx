import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

type ThemeMode = "light" | "dark";
type Language = "ar" | "en";
type Direction = "ltr" | "rtl";

interface AppSettingsContextValue {
  language: Language;
  direction: Direction;
  themeMode: ThemeMode;
  setLanguage: (lang: Language) => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const AppSettingsContext =
  createContext<AppSettingsContextValue | null>(null);

const LANGUAGE_KEY = "appLanguage";
const THEME_MODE_KEY = "appThemeMode";

function getInitialLanguage(): Language {
  const stored = localStorage.getItem(LANGUAGE_KEY);

  if (stored === "ar" || stored === "en") {
    return stored;
  }

  return "en";
}

function getInitialThemeMode(): ThemeMode {
  const stored = localStorage.getItem(THEME_MODE_KEY);

  if (stored === "light" || stored === "dark") {
    return stored;
  }

  return "light";
}

function languageToDirection(
  lang: Language,
): Direction {
  return lang === "ar" ? "rtl" : "ltr";
}

interface AppSettingsProviderProps {
  children: ReactNode;
}

export function AppSettingsProvider({
  children,
}: AppSettingsProviderProps) {
  const [language, setLanguageState] =
    useState<Language>(getInitialLanguage);
  const [themeMode, setThemeModeState] =
    useState<ThemeMode>(getInitialThemeMode);

  const direction = languageToDirection(language);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(LANGUAGE_KEY, lang);
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    localStorage.setItem(THEME_MODE_KEY, mode);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeModeState((prev) => {
      const next = prev === "light" ? "dark" : "light";
      localStorage.setItem(THEME_MODE_KEY, next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      language,
      direction,
      themeMode,
      setLanguage,
      setThemeMode,
      toggleTheme,
    }),
    [
      language,
      direction,
      themeMode,
      setLanguage,
      setThemeMode,
      toggleTheme,
    ],
  );

  return (
    <AppSettingsContext.Provider value={value}>
      {children}
    </AppSettingsContext.Provider>
  );
}

export function useAppSettings(): AppSettingsContextValue {
  const context = useContext(AppSettingsContext);

  if (!context) {
    throw new Error(
      "useAppSettings must be used within an AppSettingsProvider",
    );
  }

  return context;
}
