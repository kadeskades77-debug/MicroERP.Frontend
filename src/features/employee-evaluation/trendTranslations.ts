import { useCallback } from "react";

import { useAppSettings } from "../../app/providers/AppSettingsContext";

type NestedValue = string | { [key: string]: NestedValue };

type TrendDictionary = Record<string, NestedValue>;

/**
 * Source of truth for the Trend report card strings (consumed via
 * useTrendTranslation). Trend-owned file — shared
 * evaluationOverviewTranslations.ts is intentionally NOT extended for
 * Trend. App-wide keys (common.*, navigation.*, …) live in
 * src/app/i18n/translations.ts and are read through the shared
 * useTranslation hook — do not duplicate them here. EN and AR branches
 * must stay structurally parallel (same keys).
 */
export const trendDictionaries: Record<"en" | "ar", TrendDictionary> = {
  en: {
    trend: {
      sectionTitle: "Performance trends",
      sectionSubtitle:
        "Approved evaluation averages over the closed-period scope, one series per template.",
      loading: "Loading trend data...",
      errorTitle: "Failed to load trend data.",
      forbiddenTitle: "You do not have permission to view trend data.",
      emptyTitle: "No trend data",
      emptyDescription:
        "Trend data will appear here once evaluation data for the selected scope is available.",
      templateFallback: "Template {id}",
      averageLabel: "Average score",
      countLabel: "Evaluated",
      periodLabel: "Period",
      templateLabel: "Template",
      scoreUnavailable: "—",
      chartAria: "Average evaluation score by period and template",
      tableCaption: "Trend data by period and template",
    },
  },
  ar: {
    trend: {
      sectionTitle: "اتجاهات الأداء",
      sectionSubtitle:
        "متوسطات درجات التقييم المعتمدة لنطاق الفترات المغلقة، سلسلة واحدة لكل قالب.",
      loading: "جارٍ تحميل بيانات الاتجاهات...",
      errorTitle: "تعذر تحميل بيانات الاتجاهات.",
      forbiddenTitle: "ليس لديك صلاحية لعرض بيانات الاتجاهات.",
      emptyTitle: "لا توجد بيانات اتجاهات",
      emptyDescription:
        "ستظهر بيانات الاتجاهات هنا بمجرد توفر بيانات التقييم للنطاق المحدد.",
      templateFallback: "قالب {id}",
      averageLabel: "متوسط الدرجة",
      countLabel: "عدد التقييمات",
      periodLabel: "الفترة",
      templateLabel: "القالب",
      scoreUnavailable: "—",
      chartAria: "متوسط درجة التقييم حسب الفترة والقالب",
      tableCaption: "بيانات الاتجاهات حسب الفترة والقالب",
    },
  },
};

function getNestedValue(obj: TrendDictionary, path: string): string {
  const keys = path.split(".");
  let current: NestedValue = obj;

  for (const key of keys) {
    if (typeof current !== "object" || current === null) {
      if (import.meta.env.DEV) {
        console.warn(`[trendTranslations] Missing key: ${path}`);
      }
      return path;
    }
    current = (current as Record<string, NestedValue>)[key];
    if (current === undefined) {
      if (import.meta.env.DEV) {
        console.warn(`[trendTranslations] Missing key: ${path}`);
      }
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

export function useTrendTranslation(): {
  t: (key: string, params?: Record<string, string>) => string;
  language: "en" | "ar";
} {
  const { language } = useAppSettings();

  const t = useCallback(
    (key: string, params?: Record<string, string>): string => {
      const dict = trendDictionaries[language] ?? trendDictionaries.en;
      const value = getNestedValue(dict, key);

      if (params) {
        return interpolate(value, params);
      }

      return value;
    },
    [language],
  );

  return { t, language };
}
