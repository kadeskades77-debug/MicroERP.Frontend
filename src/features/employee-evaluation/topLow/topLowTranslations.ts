import { useCallback } from "react";

import { useAppSettings } from "../../../app/providers/AppSettingsContext";

type NestedValue = string | { [key: string]: NestedValue };

type TopLowDictionary = Record<string, NestedValue>;

/**
 * ISOLATED localization for the Top/Low feature. The shared
 * `src/app/i18n/translations.ts` is owned by another window and must not be
 * edited, so this feature carries its own en/ar dictionaries.
 */
export const topLowDictionaries: Record<"en" | "ar", TopLowDictionary> = {
  en: {
    view: {
      top: "Top",
      low: "Low",
      groupLabel: "Ranking type",
    },
    titles: {
      top: "Top Employees",
      low: "Low Employees",
    },
    count: {
      label: "Count",
    },
    table: {
      rank: "Rank",
      employee: "Employee Name",
      employeeNumber: "Employee Number",
      department: "Department",
      score: "Evaluation Score",
    },
    chart: {
      scoreAxis: "Score",
      rankLabel: "Rank {rank}",
      tooltipScore: "Score {score}",
      barAria: "Rank {rank}, {name}, score {score}",
      regionAria: "{title} bar chart",
    },
    dialog: {
      title: "Employee Details",
      name: "Employee Name",
      employeeNumber: "Employee Number",
      department: "Department",
      score: "Final Evaluation Score",
      rank: "Rank",
      period: "Period",
      close: "Close",
    },
    period: {
      monthly: "Monthly {month}/{year}",
      quarterly: "Quarterly Q{quarter} {year}",
      halfYearly: "Half-Yearly H{halfYear} {year}",
      yearly: "{year}",
    },
    exportButtons: {
      top: "Export Top",
      low: "Export Low",
      combined: "Export Combined",
      exporting: "Exporting...",
    },
    loading: "Loading...",
    error: {
      generic: "Something went wrong. Please try again.",
      forbidden: "You do not have permission to view this report.",
    },
    empty: "No results for the selected period",
    noPeriod:
      "No period applied yet. Apply the report filters on the reports page first.",
    exportSuccess: "{filename} exported successfully",
  },
  ar: {
    view: {
      top: "الأعلى",
      low: "الأدنى",
      groupLabel: "نوع الترتيب",
    },
    titles: {
      top: "الموظفون الأعلى",
      low: "الموظفون الأدنى",
    },
    count: {
      label: "العدد",
    },
    table: {
      rank: "الترتيب",
      employee: "اسم الموظف",
      employeeNumber: "رقم الموظف",
      department: "القسم",
      score: "درجة التقييم",
    },
    chart: {
      scoreAxis: "الدرجة",
      rankLabel: "الترتيب {rank}",
      tooltipScore: "الدرجة {score}",
      barAria: "الترتيب {rank}، {name}، الدرجة {score}",
      regionAria: "مخطط {title}",
    },
    dialog: {
      title: "بيانات الموظف",
      name: "اسم الموظف",
      employeeNumber: "رقم الموظف",
      department: "القسم",
      score: "الدرجة النهائية للتقييم",
      rank: "الترتيب",
      period: "الفترة",
      close: "إغلاق",
    },
    period: {
      monthly: "شهري {month}/{year}",
      quarterly: "ربع سنوي Q{quarter} {year}",
      halfYearly: "نصف سنوي H{halfYear} {year}",
      yearly: "{year}",
    },
    exportButtons: {
      top: "تصدير الأعلى",
      low: "تصدير الأدنى",
      combined: "تصدير مدمج",
      exporting: "جارٍ التصدير...",
    },
    loading: "جارٍ التحميل...",
    error: {
      generic: "حدث خطأ ما. حاول مرة أخرى.",
      forbidden: "ليس لديك صلاحية لعرض هذا التقرير.",
    },
    empty: "لا توجد نتائج للفترة المحددة",
    noPeriod: "لم يتم تطبيق فترة بعد. طبّق عوامل التصفية في صفحة التقارير أولًا.",
    exportSuccess: "تم تصدير {filename} بنجاح",
  },
};

function getNestedValue(
  obj: TopLowDictionary,
  path: string,
): string {
  const keys = path.split(".");
  let current: NestedValue = obj;

  for (const key of keys) {
    if (typeof current !== "object" || current === null) {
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

/**
 * Localized `t()` for this feature only — mirrors the shared useTranslation
 * logic against the isolated dictionaries above.
 */
export function useTopLowTranslation() {
  const { language } = useAppSettings();

  const t = useCallback(
    (key: string, params?: Record<string, string>): string => {
      const dict = topLowDictionaries[language] ?? topLowDictionaries.en;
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
