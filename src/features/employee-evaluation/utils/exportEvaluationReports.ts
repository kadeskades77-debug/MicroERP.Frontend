import type {
  DepartmentEvaluationExcelFilterDto,
  EmployeeEvaluationExcelFilterDto,
  EmployeeEvaluationHistoryExcelFilterDto,
  EmployeeMonthlyEvaluationExcelFilterDto,
  EvaluationReportPeriod,
} from "../types/employeeEvaluation.types";
import {
  exportAllEmployeesExcel,
  exportDepartmentExcel,
  exportEmployeeHistoryExcel,
  exportEmployeeMonthlyExcel,
} from "../api/employeeEvaluationApi";
import {
  triggerDownload,
  sanitizeFilename,
} from "../../../utils/downloadUtils";

const PERIOD_LABELS: Record<number, string> = {
  [1 as EvaluationReportPeriod]: "Monthly",
  [2 as EvaluationReportPeriod]: "Quarterly",
  [3 as EvaluationReportPeriod]: "HalfYearly",
  [4 as EvaluationReportPeriod]: "Yearly",
};

function buildPeriodLabel(filter: {
  period?: EvaluationReportPeriod;
  month?: number;
  quarter?: number;
  halfYear?: number;
  year?: number;
}): string {
  const parts: string[] = [];
  if (filter.year) parts.push(String(filter.year));
  if (filter.period) parts.push(PERIOD_LABELS[filter.period] ?? "");
  if (filter.month) parts.push(`M${filter.month}`);
  if (filter.quarter) parts.push(`Q${filter.quarter}`);
  if (filter.halfYear) parts.push(`H${filter.halfYear}`);
  return parts.join("-");
}

export async function handleExportAllEmployees(
  filter: EmployeeEvaluationExcelFilterDto,
): Promise<void> {
  const blob = await exportAllEmployeesExcel(filter);
  const periodLabel = buildPeriodLabel(filter);
  triggerDownload(blob, `Employee-Evaluations-${periodLabel}.xlsx`);
}

export async function handleExportEmployeeHistory(
  filter: EmployeeEvaluationHistoryExcelFilterDto,
): Promise<void> {
  const blob = await exportEmployeeHistoryExcel(filter);
  const periodLabel = buildPeriodLabel(filter);
  triggerDownload(blob, `Employee-${filter.employeeId}-${periodLabel}-Evaluations.xlsx`);
}

export async function handleExportEmployeeMonthly(
  filter: EmployeeMonthlyEvaluationExcelFilterDto,
): Promise<void> {
  const blob = await exportEmployeeMonthlyExcel(filter);
  const monthName = new Date(filter.year ?? new Date().getFullYear(), filter.month - 1).toLocaleString("en", { month: "long" });
  const year = filter.year ?? new Date().getFullYear();
  triggerDownload(blob, `Employee-${filter.employeeId}-${monthName}-${year}-Evaluation.xlsx`);
}

export async function handleExportDepartment(
  departmentId: number,
  filter: DepartmentEvaluationExcelFilterDto,
): Promise<void> {
  const blob = await exportDepartmentExcel(departmentId, filter);
  const periodLabel = buildPeriodLabel(filter);
  triggerDownload(blob, `Department-${departmentId}-${periodLabel}-Evaluations.xlsx`);
}
