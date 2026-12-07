import { useCallback } from "react";

import { useAppSettings } from "../../app/providers/AppSettingsContext";

type NestedValue = string | { [key: string]: NestedValue };

type EvaluationOverviewDictionary = Record<string, NestedValue>;

/**
 * Source of truth for page-scoped translation keys of the Employee
 * Evaluation Overview page (consumed via useEvaluationOverviewTranslation).
 * App-wide keys (common.*, navigation.*, …) live in src/app/i18n/translations.ts
 * and are read through the shared useTranslation hook — do not duplicate them
 * here. EN and AR branches must stay structurally parallel (same keys).
 */
export const evaluationOverviewDictionaries: Record<
  "en" | "ar",
  EvaluationOverviewDictionary
> = {
  en: {
    page: {
      title: "Employee Evaluation Overview",
      subtitle: "Closed-period evaluation scope and coverage metrics.",
      breadcrumbLabel: "Breadcrumb",
    },
    scope: {
      title: "Evaluation scope",
      period: "Period",
      dates: "Date range",
      status: "Status",
      closed: "Closed",
      loading: "Loading evaluation scope...",
      errorTitle: "Failed to load the evaluation scope.",
      emptyTitle: "No closed evaluation period",
      emptyDescription:
        "The evaluation scope will appear here once a period is closed.",
      invalidDates: "The closed period is missing date information.",
    },
    coverage: {
      sectionTitle: "Evaluation coverage",
      sectionSubtitle: "Coverage metrics for the current closed-period scope.",
      eligibleEmployees: "Eligible employees",
      closedPeriodsInScope: "Closed periods in scope",
      opportunities: "Evaluation opportunities",
      coveredOpportunities: "Covered opportunities",
      completionRate: "Completion rate",
      uniqueEmployeesEvaluated: "Employees evaluated",
      rateUnavailable: "—",
      rateUnavailableCaption: "No opportunities recorded for this scope.",
      loading: "Loading coverage metrics...",
      errorTitle: "Failed to load coverage metrics.",
      forbiddenTitle: "You do not have permission to view coverage metrics.",
      emptyTitle: "No coverage data",
      emptyDescription:
        "Coverage metrics will appear here once evaluation data for the selected scope is available.",
    },
    summary: {
      sectionTitle: "Summary KPIs",
      sectionSubtitle:
        "Key evaluation totals for the current closed-period scope.",
      totalEvaluations: "Total evaluations",
      evaluatedEmployees: "Evaluated employees",
      templateAveragesTitle: "Average score by template",
      averageScore: "Average score",
      loading: "Loading summary metrics...",
      errorTitle: "Failed to load summary metrics.",
      emptyTitle: "No summary data",
      emptyDescription:
        "Summary metrics will appear here once evaluation data for the selected scope is available.",
      templateFallback: "Template {id}",
      noData: "No data",
    },
    distribution: {
      sectionTitle: "Performance distribution",
      sectionSubtitle:
        "Approved evaluations grouped by final-rate level for the current scope.",
      levelLabel: "Level",
      countLabel: "Count",
      shareLabel: "Share",
      shareUnavailable: "—",
      loading: "Loading performance distribution...",
      errorTitle: "Failed to load performance distribution.",
      emptyTitle: "No distribution data",
      emptyDescription:
        "The distribution will appear here once evaluation data for the selected scope is available.",
      disclosure:
        "Final-rate levels are stored evaluation results. Scores across different evaluation templates are not directly comparable; this distribution mixes templates without normalization.",
    },
    topLow: {
      sectionTitle: "Top & low performers",
      sectionSubtitle:
        "Ranked employees for the current closed-period scope.",
      topTitle: "Top performers",
      lowTitle: "Low performers",
      countLabel: "Count",
      rankLabel: "Rank",
      nameLabel: "Employee",
      departmentLabel: "Department",
      scoreLabel: "Score",
      loading: "Loading rankings...",
      errorTitle: "Failed to load rankings.",
      emptyTitle: "No ranking data",
      emptyDescription:
        "Rankings will appear here once evaluation data for the selected scope is available.",
    },
  },
  ar: {
    page: {
      title: "نظرة عامة على تقييم الموظفين",
      subtitle: "نطاق التقييم للفترات المغلقة ومقاييس التغطية.",
      breadcrumbLabel: "مسار التنقل",
    },
    scope: {
      title: "نطاق التقييم",
      period: "الفترة",
      dates: "النطاق الزمني",
      status: "الحالة",
      closed: "مغلقة",
      loading: "جارٍ تحميل نطاق التقييم...",
      errorTitle: "تعذر تحميل نطاق التقييم.",
      emptyTitle: "لا توجد فترة تقييم مغلقة",
      emptyDescription: "سيظهر نطاق التقييم هنا بمجرد إغلاق فترة.",
      invalidDates: "تحتوي فترة التقييم المغلقة على معلومات تاريخ ناقصة.",
    },
    coverage: {
      sectionTitle: "تغطية التقييم",
      sectionSubtitle: "مقاييس التغطية لنطاق الفترة المغلقة الحالي.",
      eligibleEmployees: "الموظفون المؤهلون",
      closedPeriodsInScope: "الفترات المغلقة ضمن النطاق",
      opportunities: "فرص التقييم",
      coveredOpportunities: "الفرص المغطاة",
      completionRate: "معدل الإنجاز",
      uniqueEmployeesEvaluated: "الموظفون المُقيَّمون",
      rateUnavailable: "—",
      rateUnavailableCaption: "لا توجد فرص مسجلة لهذا النطاق.",
      loading: "جارٍ تحميل مقاييس التغطية...",
      errorTitle: "تعذر تحميل مقاييس التغطية.",
      forbiddenTitle: "ليس لديك صلاحية لعرض مقاييس التغطية.",
      emptyTitle: "لا توجد بيانات تغطية",
      emptyDescription:
        "ستظهر مقاييس التغطية هنا بمجرد توفر بيانات التقييم للنطاق المحدد.",
    },
    summary: {
      sectionTitle: "ملخص المؤشرات",
      sectionSubtitle: "مجاميع التقييم الرئيسية لنطاق الفترة المغلقة الحالي.",
      totalEvaluations: "إجمالي التقييمات",
      evaluatedEmployees: "الموظفون المُقيَّمون",
      templateAveragesTitle: "متوسط الدرجة حسب القالب",
      averageScore: "متوسط الدرجة",
      loading: "جارٍ تحميل ملخص المؤشرات...",
      errorTitle: "تعذر تحميل ملخص المؤشرات.",
      emptyTitle: "لا توجد بيانات ملخص",
      emptyDescription:
        "ستظهر مؤشرات الملخص هنا بمجرد توفر بيانات التقييم للنطاق المحدد.",
      templateFallback: "القالب {id}",
      noData: "لا توجد بيانات",
    },
    distribution: {
      sectionTitle: "توزيع الأداء",
      sectionSubtitle:
        "التقييمات المعتمدة مجمّعة حسب مستوى التقييم النهائي للنطاق الحالي.",
      levelLabel: "المستوى",
      countLabel: "العدد",
      shareLabel: "النسبة",
      shareUnavailable: "—",
      loading: "جارٍ تحميل توزيع الأداء...",
      errorTitle: "تعذر تحميل توزيع الأداء.",
      emptyTitle: "لا توجد بيانات توزيع",
      emptyDescription:
        "سيظهر التوزيع هنا بمجرد توفر بيانات التقييم للنطاق المحدد.",
      disclosure:
        "مستويات التقييم النهائي نتائج مخزّنة. الدرجات بين قوالب التقييم المختلفة غير قابلة للمقارنة مباشرة؛ يخلط هذا التوزيع بين القوالب دون تطبيع.",
    },
    topLow: {
      sectionTitle: "أفضل وأدنى الأداء",
      sectionSubtitle:
        "الموظفون المرتّبون لنطاق الفترة المغلقة الحالي.",
      topTitle: "الأفضل أداءً",
      lowTitle: "الأدنى أداءً",
      countLabel: "العدد",
      rankLabel: "الترتيب",
      nameLabel: "الموظف",
      departmentLabel: "القسم",
      scoreLabel: "الدرجة",
      loading: "جارٍ تحميل الترتيب...",
      errorTitle: "تعذر تحميل الترتيب.",
      emptyTitle: "لا توجد بيانات ترتيب",
      emptyDescription:
        "سيظهر الترتيب هنا بمجرد توفر بيانات التقييم للنطاق المحدد.",
    },
  },
};

function getNestedValue(
  obj: EvaluationOverviewDictionary,
  path: string,
): string {
  const keys = path.split(".");
  let current: NestedValue = obj;

  for (const key of keys) {
    if (typeof current !== "object" || current === null) {
      if (import.meta.env.DEV) {
        console.warn(`[evaluationOverviewTranslations] Missing key: ${path}`);
      }
      return path;
    }
    current = (current as Record<string, NestedValue>)[key];
    if (current === undefined) {
      if (import.meta.env.DEV) {
        console.warn(`[evaluationOverviewTranslations] Missing key: ${path}`);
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

export function useEvaluationOverviewTranslation(): {
  t: (key: string, params?: Record<string, string>) => string;
  language: "en" | "ar";
} {
  const { language } = useAppSettings();

  const t = useCallback(
    (key: string, params?: Record<string, string>): string => {
      const dict =
        evaluationOverviewDictionaries[language] ??
        evaluationOverviewDictionaries.en;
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
