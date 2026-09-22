import { triggerDownload } from "../../../utils/downloadUtils";
import {
  exportPayrollSummaryReport,
  exportPayrollSummaryPdf,
  exportPayrollDetailsReport,
  exportPayrollDetailsPdf,
  exportEmployeePayrollHistoryReport,
  exportEmployeePayrollHistoryPdf,
  exportPayrollStatisticsReport,
  exportPayrollStatisticsPdf,
  exportSalaryComponentReport,
  exportAttendanceDeductionReport,
  exportAdjustmentReport,
  exportAdjustmentPdf,
  exportBankTransferReport,
  exportPayrollPayslipPdf,
} from "../api/payrollApi";
import type {
  PayrollSummaryFilterDto,
  PayrollDetailsReportFilterDto,
  EmployeePayrollHistoryReportFilterDto,
  PayrollStatisticsFilterDto,
  SalaryComponentReportFilterDto,
  AttendanceDeductionReportFilterDto,
  AdjustmentReportFilterDto,
  BankTransferReportFilterDto,
} from "../types/payroll.types";

function buildFilterSuffix(params: Record<string, unknown>): string {
  const parts: string[] = [];
  if (params.departmentId) parts.push(`Dept-${params.departmentId}`);
  if (params.employeeId) parts.push(`Emp-${params.employeeId}`);
  if (params.payrollPeriodId) parts.push(`Period-${params.payrollPeriodId}`);
  if (params.year) parts.push(`Year-${params.year}`);
  return parts.length > 0 ? `-${parts.join("-")}` : "";
}

// ── Excel Exports ────────────────────────────────────────────

export async function handleExportPayrollSummaryExcel(filter: PayrollSummaryFilterDto): Promise<void> {
  const blob = await exportPayrollSummaryReport(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `PayrollSummary${suffix}.xlsx`);
}

export async function handleExportPayrollDetailsExcel(filter: PayrollDetailsReportFilterDto): Promise<void> {
  const blob = await exportPayrollDetailsReport(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `PayrollDetails${suffix}.xlsx`);
}

export async function handleExportEmployeePayrollHistoryExcel(filter: EmployeePayrollHistoryReportFilterDto): Promise<void> {
  const blob = await exportEmployeePayrollHistoryReport(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `EmployeePayrollHistory${suffix}.xlsx`);
}

export async function handleExportPayrollStatisticsExcel(filter: PayrollStatisticsFilterDto): Promise<void> {
  const blob = await exportPayrollStatisticsReport(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `PayrollStatistics${suffix}.xlsx`);
}

export async function handleExportSalaryComponentsExcel(filter: SalaryComponentReportFilterDto): Promise<void> {
  const blob = await exportSalaryComponentReport(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `SalaryComponents${suffix}.xlsx`);
}

export async function handleExportAttendanceDeductionsExcel(filter: AttendanceDeductionReportFilterDto): Promise<void> {
  const blob = await exportAttendanceDeductionReport(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `AttendanceDeductions${suffix}.xlsx`);
}

export async function handleExportAdjustmentsExcel(filter: AdjustmentReportFilterDto): Promise<void> {
  const blob = await exportAdjustmentReport(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `Adjustments${suffix}.xlsx`);
}

export async function handleExportBankTransferExcel(filter: BankTransferReportFilterDto): Promise<void> {
  const blob = await exportBankTransferReport(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `BankTransfer${suffix}.xlsx`);
}

// ── PDF Exports ──────────────────────────────────────────────

export async function handleExportPayrollPayslipPdf(payrollId: number): Promise<void> {
  const blob = await exportPayrollPayslipPdf(payrollId);
  triggerDownload(blob, `Payslip-${payrollId}.pdf`);
}

export async function handleExportPayrollSummaryPdf(filter: PayrollSummaryFilterDto): Promise<void> {
  const blob = await exportPayrollSummaryPdf(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `PayrollSummary${suffix}.pdf`);
}

export async function handleExportPayrollStatisticsPdf(filter: PayrollStatisticsFilterDto): Promise<void> {
  const blob = await exportPayrollStatisticsPdf(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `PayrollStatistics${suffix}.pdf`);
}

export async function handleExportPayrollDetailsPdf(filter: PayrollDetailsReportFilterDto): Promise<void> {
  const blob = await exportPayrollDetailsPdf(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `PayrollDetails${suffix}.pdf`);
}

export async function handleExportEmployeePayrollHistoryPdf(filter: EmployeePayrollHistoryReportFilterDto): Promise<void> {
  const blob = await exportEmployeePayrollHistoryPdf(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `EmployeePayrollHistory${suffix}.pdf`);
}

export async function handleExportAdjustmentsPdf(filter: AdjustmentReportFilterDto): Promise<void> {
  const blob = await exportAdjustmentPdf(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `Adjustments${suffix}.pdf`);
}
