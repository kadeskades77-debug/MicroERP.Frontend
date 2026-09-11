import { useCallback } from "react";

import { useAppSettings } from "../providers/AppSettingsContext";
import { translations } from "./translations";
import type { SupportedLanguage } from "./translations";

type NestedValue = string | { [key: string]: NestedValue };

function getNestedValue(
  obj: Record<string, NestedValue>,
  path: string,
): string {
  const keys = path.split(".");
  let current: NestedValue = obj;

  for (const key of keys) {
    if (
      typeof current !== "object" ||
      current === null
    ) {
      return path;
    }

    current = (current as Record<string, NestedValue>)[key];

    if (current === undefined) {
      return path;
    }
  }

  return typeof current === "string" ? current : path;
}

function interpolate(
  template: string,
  params: Record<string, string>,
): string {
  return template.replace(
    /\{(\w+)\}/g,
    (_, key: string) => params[key] ?? `{${key}}`,
  );
}

export function useTranslation() {
  const { language } = useAppSettings();

  const t = useCallback(
    (
      key: string,
      params?: Record<string, string>,
    ): string => {
      const lang =
        translations[language as SupportedLanguage] ??
        translations.en;

      const value = getNestedValue(
        lang as Record<string, NestedValue>,
        key,
      );

      if (params) {
        return interpolate(value, params);
      }

      return value;
    },
    [language],
  );

  return { t, language };
}
