import { EvaluationPeriodStatus } from "../types/evaluationPeriod.types";

export const EVALUATION_PERIOD_STATUS_KEYS: Record<number, string> = {
  [EvaluationPeriodStatus.Draft]: "evaluationPeriod.draft",
  [EvaluationPeriodStatus.Open]: "evaluationPeriod.open",
  [EvaluationPeriodStatus.Closed]: "evaluationPeriod.closed",
};

export const CURRENT_YEAR = new Date().getFullYear();
export const YEAR_OPTIONS = Array.from({ length: 10 }, (_, i) => CURRENT_YEAR - 5 + i);

interface MonthOption {
  value: number;
  labelKey: string;
}

export const MONTH_OPTIONS: MonthOption[] = [
  { value: 1, labelKey: "evaluation.month1" },
  { value: 2, labelKey: "evaluation.month2" },
  { value: 3, labelKey: "evaluation.month3" },
  { value: 4, labelKey: "evaluation.month4" },
  { value: 5, labelKey: "evaluation.month5" },
  { value: 6, labelKey: "evaluation.month6" },
  { value: 7, labelKey: "evaluation.month7" },
  { value: 8, labelKey: "evaluation.month8" },
  { value: 9, labelKey: "evaluation.month9" },
  { value: 10, labelKey: "evaluation.month10" },
  { value: 11, labelKey: "evaluation.month11" },
  { value: 12, labelKey: "evaluation.month12" },
];
