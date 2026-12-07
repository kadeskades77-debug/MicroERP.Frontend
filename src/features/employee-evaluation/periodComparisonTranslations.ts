import { useCallback } from "react";

import { useAppSettings } from "../../app/providers/AppSettingsContext";

type NestedValue = string | { [key: string]: NestedValue };

type PeriodComparisonDictionary = Record<string, NestedValue>;

/**
 * PC-owned source of truth for Period Comparison (F-PC.4) translation
 * keys, consumed via usePeriodComparisonTranslation. Kept separate from
 * evaluationOverviewTranslations.ts (shared Overview file, untouched
 * under the PC scope lock). EN and AR branches must stay structurally
 * parallel (same keys). App-wide keys (common.*, evaluation.* …) live in
 * src/app/i18n/translations.ts and are read through the shared
 * useTranslation hook — do not duplicate them here.
 */
export const periodComparisonDictionaries: Record<
  "en" | "ar",
  PeriodComparisonDictionary
> = {
  en: {
    sectionTitle: "Period comparison",
    sectionSubtitle:
      "Current vs previous closed period, per template.",
    currentPeriodLabel: "Current period",
    previousPeriodLabel: "Previous period",
    noPreviousTitle: "No previous period available",
    noPreviousDescription:
      "This period has no closed previous period to compare against, so comparison metrics are not shown.",
    fallbackCountNote:
      "The Previous count column repeats the current period's count as a fallback — it does not imply that an actual previous period exists.",
    templateLabel: "Template",
    currentAverageLabel: "Current avg",
    currentCountLabel: "Current count",
    prevAverageLabel: "Previous avg",
    prevCountLabel: "Previous count",
    deltaPointsLabel: "Change (points)",
    deltaPercentLabel: "Change (%)",
    deletedBadge: "Deleted",
    unavailable: "—",
    deltaSignNote:
      "A + sign means the current period is higher; a − sign means lower.",
    loading: "Loading period comparison...",
    errorTitle: "Failed to load period comparison.",
    emptyTitle: "No templates in scope",
    emptyDescription:
      "The period comparison will appear here once template-level evaluation results for the selected periods are available.",
  },
  ar: {
    sectionTitle: "مقارنة الفترات",
    sectionSubtitle:
      "المقارنة بين الفترة الحالية والفترة المغلقة السابقة لكل قالب.",
    currentPeriodLabel: "الفترة الحالية",
    previousPeriodLabel: "الفترة السابقة",
    noPreviousTitle: "لا توجد فترة سابقة للمقارنة",
    noPreviousDescription:
      "لا توجد فترة مغلقة سابقة يمكن مقارنتها مع الفترة المحددة، ولذلك لا تظهر مقاييس المقارنة.",
    fallbackCountNote:
      "يُظهر عمود «عدد الفترة السابقة» عدد الفترة الحالية كبديل، ولا يعني ذلك وجود فترة سابقة فعلية.",
    templateLabel: "القالب",
    currentAverageLabel: "متوسط الفترة الحالية",
    currentCountLabel: "عدد الفترة الحالية",
    prevAverageLabel: "متوسط الفترة السابقة",
    prevCountLabel: "عدد الفترة السابقة",
    deltaPointsLabel: "التغيّر (نقاط)",
    deltaPercentLabel: "التغيّر (٪)",
    deletedBadge: "محذوف",
    unavailable: "—",
    deltaSignNote:
      "علامة ‎+‎ تعني ارتفاع الفترة الحالية عن السابقة، وعلامة ‎−‎ تعني انخفاضها.",
    loading: "جارٍ تحميل مقارنة الفترات...",
    errorTitle: "تعذر تحميل مقارنة الفترات.",
    emptyTitle: "لا توجد قوالب ضمن النطاق",
    emptyDescription:
      "ستظهر مقارنة الفترات هنا بمجرد توفر نتائج التقييم لكل قالب للفترتين المحددين.",
  },
};

function getNestedValue(
  obj: PeriodComparisonDictionary,
  path: string,
): string {
  const keys = path.split(".");
  let current: NestedValue = obj;

  for (const key of keys) {
    if (typeof current !== "object" || current === null) {
      if (import.meta.env.DEV) {
        console.warn(`[periodComparisonTranslations] Missing key: ${path}`);
      }
      return path;
    }
    current = (current as Record<string, NestedValue>)[key];
    if (current === undefined) {
      if (import.meta.env.DEV) {
        console.warn(`[periodComparisonTranslations] Missing key: ${path}`);
      }
      return path;
    }
  }

  return typeof current === "string" ? current : path;
}

export function usePeriodComparisonTranslation(): {
  t: (key: string, params?: Record<string, string>) => string;
  language: "en" | "ar";
} {
  const { language } = useAppSettings();

  const t = useCallback(
    (key: string, params?: Record<string, string>): string => {
      const dict =
        periodComparisonDictionaries[language] ??
        periodComparisonDictionaries.en;
      const value = getNestedValue(dict, key);

      if (params) {
        return value.replace(
          /\{(\w+)\}/g,
          (_, keyName: string) => params[keyName] ?? `{${keyName}}`,
        );
      }

      return value;
    },
    [language],
  );

  return { t, language };
}
