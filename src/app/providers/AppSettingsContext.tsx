import { createContext, useContext } from "react";

type ThemeMode = "light" | "dark";
type Language = "ar" | "en";
type Direction = "ltr" | "rtl";

export interface AppSettingsContextValue {
  language: Language;
  direction: Direction;
  themeMode: ThemeMode;
  setLanguage: (lang: Language) => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

export const AppSettingsContext =
  createContext<AppSettingsContextValue | null>(null);

export function useAppSettings(): AppSettingsContextValue {
  const context = useContext(AppSettingsContext);

  if (!context) {
    throw new Error(
      "useAppSettings must be used within an AppSettingsProvider",
    );
  }

  return context;
}
