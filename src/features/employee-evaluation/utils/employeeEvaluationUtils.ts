import {
  EmployeeEvaluationStatus,
  EvaluationReportPeriod,
  FinalRate,
} from "../types/employeeEvaluation.types";
import type { ReportPeriodFilterValues } from "../types/employeeEvaluationReports.types";

export const STATUS_KEYS: Record<number, string> = {
  [EmployeeEvaluationStatus.Draft]: "evaluation.draft",
  [EmployeeEvaluationStatus.InProgress]: "evaluation.inProgress",
  [EmployeeEvaluationStatus.Submitted]: "evaluation.submitted",
  [EmployeeEvaluationStatus.Approved]: "evaluation.approved",
  [EmployeeEvaluationStatus.Rejected]: "evaluation.rejected",
};

export function getStatusVariant(
  status: number,
): "default" | "info" | "success" | "warning" | "danger" {
  if (status === EmployeeEvaluationStatus.Draft) return "info";
  if (status === EmployeeEvaluationStatus.InProgress) return "warning";
  if (status === EmployeeEvaluationStatus.Submitted) return "default";
  if (status === EmployeeEvaluationStatus.Approved) return "success";
  if (status === EmployeeEvaluationStatus.Rejected) return "danger";
  return "default";
}

export function getFinalRateLabel(rate: number): string {
  if (rate === FinalRate.Poor) return "evaluation.poor";
  if (rate === FinalRate.Acceptable) return "evaluation.acceptable";
  if (rate === FinalRate.Good) return "evaluation.good";
  if (rate === FinalRate.VeryGood) return "evaluation.veryGood";
  if (rate === FinalRate.Excellent) return "evaluation.excellent";
  return "evaluation.poor";
}

export function getFinalRateVariant(
  rate: number,
): "success" | "info" | "warning" | "danger" {
  if (rate === FinalRate.Excellent) return "success";
  if (rate === FinalRate.VeryGood) return "success";
  if (rate === FinalRate.Good) return "info";
  if (rate === FinalRate.Acceptable) return "warning";
  return "danger";
}

export function periodSubdivisionParams(values: ReportPeriodFilterValues): {
  month?: number;
  quarter?: number;
  halfYear?: number;
} {
  return {
    month:
      values.period === EvaluationReportPeriod.Monthly
        ? values.month
        : undefined,
    quarter:
      values.period === EvaluationReportPeriod.Quarterly
        ? values.quarter
        : undefined,
    halfYear:
      values.period === EvaluationReportPeriod.HalfYearly
        ? values.halfYear
        : undefined,
  };
}
