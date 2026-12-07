import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

import { invalidateFormatLanguage } from "../i18n/format";
import {
  AppSettingsContext,
  type AppSettingsContextValue,
} from "./AppSettingsContext";

type ThemeMode = "light" | "dark";
type Language = "ar" | "en";
type Direction = "ltr" | "rtl";

const LANGUAGE_KEY = "appLanguage";
const THEME_MODE_KEY = "appThemeMode";

function getInitialLanguage(): Language {
  let stored: string | null = null;

  try {
    stored = localStorage.getItem(LANGUAGE_KEY);
  } catch {
    /* storage unavailable: fall back to default */
  }

  if (stored === "ar" || stored === "en") {
    return stored;
  }

  return "en";
}

function getInitialThemeMode(): ThemeMode {
  let stored: string | null = null;

  try {
    stored = localStorage.getItem(THEME_MODE_KEY);
  } catch {
    /* storage unavailable: fall back to default */
  }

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

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dir = direction;
    root.lang = language;
  }, [language, direction]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);

    try {
      localStorage.setItem(LANGUAGE_KEY, lang);
    } catch {
      /* storage unavailable: keep in-memory state only */
    }

    invalidateFormatLanguage();
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);

    try {
      localStorage.setItem(THEME_MODE_KEY, mode);
    } catch {
      /* storage unavailable: keep in-memory state only */
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeModeState((prev) => {
      const next = prev === "light" ? "dark" : "light";

      try {
        localStorage.setItem(THEME_MODE_KEY, next);
      } catch {
        /* storage unavailable: keep in-memory state only */
      }

      return next;
    });
  }, []);

  const value = useMemo<AppSettingsContextValue>(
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
