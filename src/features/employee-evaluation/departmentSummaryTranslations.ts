import { useCallback } from "react";

import { useAppSettings } from "../../app/providers/AppSettingsContext";

type NestedValue = string | { [key: string]: NestedValue };

type DepartmentSummaryDictionary = Record<string, NestedValue>;

/**
 * DP-owned source of truth for Department Summary (F-DP.4) translation
 * keys, consumed via useDepartmentSummaryTranslation. Kept separate from
 * evaluationOverviewTranslations.ts (shared Overview file, untouched
 * under the DP scope lock). EN and AR branches must stay structurally
 * parallel (same keys). App-wide keys (common.*, evaluation.* …) live in
 * src/app/i18n/translations.ts and are read through the shared
 * useTranslation hook — do not duplicate them here.
 */
export const departmentSummaryDictionaries: Record<
  "en" | "ar",
  DepartmentSummaryDictionary
> = {
  en: {
    sectionTitle: "Department summary",
    sectionSubtitle:
      "Evaluation statistics per department for the current closed-period scope.",
    departmentLabel: "Department",
    templateIdLabel: "Template ID",
    evaluatedCountLabel: "Evaluated",
    averageLabel: "Average score",
    finalRateLabel: "Final rate",
    unavailable: "—",
    loading: "Loading department summary...",
    errorTitle: "Failed to load department summary.",
    emptyTitle: "No department data",
    emptyDescription:
      "The department summary will appear here once evaluation data for the selected scope is available.",
  },
  ar: {
    sectionTitle: "ملخص الأقسام",
    sectionSubtitle:
      "إحصائيات التقييم لكل قسم لنطاق الفترة المغلقة الحالي.",
    departmentLabel: "القسم",
    templateIdLabel: "معرّف القالب",
    evaluatedCountLabel: "المُقيَّمون",
    averageLabel: "متوسط الدرجة",
    finalRateLabel: "التقييم النهائي",
    unavailable: "—",
    loading: "جارٍ تحميل ملخص الأقسام...",
    errorTitle: "تعذر تحميل ملخص الأقسام.",
    emptyTitle: "لا توجد بيانات أقسام",
    emptyDescription:
      "سيظهر ملخص الأقسام هنا بمجرد توفر بيانات التقييم للنطاق المحدد.",
  },
};

function getNestedValue(
  obj: DepartmentSummaryDictionary,
  path: string,
): string {
  const keys = path.split(".");
  let current: NestedValue = obj;

  for (const key of keys) {
    if (typeof current !== "object" || current === null) {
      if (import.meta.env.DEV) {
        console.warn(`[departmentSummaryTranslations] Missing key: ${path}`);
      }
      return path;
    }
    current = (current as Record<string, NestedValue>)[key];
    if (current === undefined) {
      if (import.meta.env.DEV) {
        console.warn(`[departmentSummaryTranslations] Missing key: ${path}`);
      }
      return path;
    }
  }

  return typeof current === "string" ? current : path;
}

export function useDepartmentSummaryTranslation(): {
  t: (key: string, params?: Record<string, string>) => string;
  language: "en" | "ar";
} {
  const { language } = useAppSettings();

  const t = useCallback(
    (key: string, params?: Record<string, string>): string => {
      const dict =
        departmentSummaryDictionaries[language] ??
        departmentSummaryDictionaries.en;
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
