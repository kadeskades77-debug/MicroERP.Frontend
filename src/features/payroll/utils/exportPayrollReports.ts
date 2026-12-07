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
  exportAttendanceDeductionPdf,
  exportAdjustmentReport,
  exportAdjustmentPdf,
  exportBankTransferReport,
  exportBankTransferPdf,
  exportPayrollTrendReport,
  exportPayrollTrendPdf,
  exportPayrollReconciliationReport,
  exportPayrollReconciliationPdf,
  exportPayrollComparisonReport,
  exportPayrollComparisonPdf,
  exportPayrollPayslipPdf,
  exportSalaryRecordsExcel,
  exportSalaryRecordsPdf,
  exportBulkPayslipsPdf,
} from "../api/payrollApi";
import type { SalaryRecordsExportFilter } from "../api/payrollApi";
import type { BulkPayslipPdfExportResult } from "../api/payrollApi";
import type {
  PayrollSummaryFilterDto,
  PayrollDetailsReportFilterDto,
  EmployeePayrollHistoryReportFilterDto,
  PayrollStatisticsFilterDto,
  SalaryComponentReportFilterDto,
  AttendanceDeductionReportFilterDto,
  AdjustmentReportFilterDto,
  BankTransferReportFilterDto,
  PayrollTrendFilterDto,
  PayrollReconciliationFilterDto,
  PayrollComparisonFilterDto,
} from "../types/payroll.types";

interface ExportFilterParams {
  payrollId?: number;
  payrollPeriodId?: number;
  periodId?: number;
  departmentId?: number;
  employeeId?: number;
  year?: number;
  basePeriodId?: number;
  comparisonPeriodId?: number;
}

function buildFilterSuffix(params: ExportFilterParams): string {
  const parts: string[] = [];
  if (params.departmentId) parts.push(`Dept-${params.departmentId}`);
  if (params.employeeId) parts.push(`Emp-${params.employeeId}`);
  if (params.payrollId) parts.push(`Pay-${params.payrollId}`);
  if (params.payrollPeriodId) parts.push(`Period-${params.payrollPeriodId}`);
  if (params.periodId) parts.push(`Period-${params.periodId}`);
  if (params.year) parts.push(`Year-${params.year}`);
  if (params.basePeriodId) parts.push(`Base-${params.basePeriodId}`);
  if (params.comparisonPeriodId) parts.push(`Vs-${params.comparisonPeriodId}`);
  return parts.length > 0 ? `-${parts.join("-")}` : "";
}

// ── Excel Exports ────────────────────────────────────────────

export async function handleExportPayrollSummaryExcel(filter: PayrollSummaryFilterDto): Promise<void> {
  const blob = await exportPayrollSummaryReport(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `PayrollSummary${suffix}.xlsx`);
}

export async function handleExportPayrollDetailsExcel(filter: PayrollDetailsReportFilterDto): Promise<void> {
  const blob = await exportPayrollDetailsReport(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `PayrollDetails${suffix}.xlsx`);
}

export async function handleExportEmployeePayrollHistoryExcel(filter: EmployeePayrollHistoryReportFilterDto): Promise<void> {
  const blob = await exportEmployeePayrollHistoryReport(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `EmployeePayrollHistory${suffix}.xlsx`);
}

export async function handleExportPayrollStatisticsExcel(filter: PayrollStatisticsFilterDto): Promise<void> {
  const blob = await exportPayrollStatisticsReport(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `PayrollStatistics${suffix}.xlsx`);
}

export async function handleExportSalaryComponentsExcel(filter: SalaryComponentReportFilterDto): Promise<void> {
  const blob = await exportSalaryComponentReport(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `SalaryComponents${suffix}.xlsx`);
}

export async function handleExportAttendanceDeductionsExcel(filter: AttendanceDeductionReportFilterDto): Promise<void> {
  const blob = await exportAttendanceDeductionReport(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `AttendanceDeductions${suffix}.xlsx`);
}

export async function handleExportAdjustmentsExcel(filter: AdjustmentReportFilterDto): Promise<void> {
  const blob = await exportAdjustmentReport(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `Adjustments${suffix}.xlsx`);
}

export async function handleExportBankTransferExcel(filter: BankTransferReportFilterDto): Promise<void> {
  const blob = await exportBankTransferReport(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `BankTransfer${suffix}.xlsx`);
}

export async function handleExportTrendExcel(filter: PayrollTrendFilterDto): Promise<void> {
  const blob = await exportPayrollTrendReport(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `PayrollTrend${suffix}.xlsx`);
}

export async function handleExportReconciliationExcel(filter: PayrollReconciliationFilterDto): Promise<void> {
  const blob = await exportPayrollReconciliationReport(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `PayrollReconciliation${suffix}.xlsx`);
}

export async function handleExportComparisonExcel(filter: PayrollComparisonFilterDto): Promise<void> {
  const blob = await exportPayrollComparisonReport(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `PayrollComparison${suffix}.xlsx`);
}

export async function handleExportSalaryRecordsExcel(filter: SalaryRecordsExportFilter): Promise<void> {
  const blob = await exportSalaryRecordsExcel(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `SalaryRecords${suffix}.xlsx`);
}

// ── PDF Exports ──────────────────────────────────────────────

export async function handleExportPayrollPayslipPdf(payrollId: number): Promise<void> {
  const blob = await exportPayrollPayslipPdf(payrollId);
  triggerDownload(blob, `Payslip-${payrollId}.pdf`);
}

export async function handleExportPayrollSummaryPdf(filter: PayrollSummaryFilterDto): Promise<void> {
  const blob = await exportPayrollSummaryPdf(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `PayrollSummary${suffix}.pdf`);
}

export async function handleExportPayrollStatisticsPdf(filter: PayrollStatisticsFilterDto): Promise<void> {
  const blob = await exportPayrollStatisticsPdf(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `PayrollStatistics${suffix}.pdf`);
}

export async function handleExportPayrollDetailsPdf(filter: PayrollDetailsReportFilterDto): Promise<void> {
  const blob = await exportPayrollDetailsPdf(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `PayrollDetails${suffix}.pdf`);
}

export async function handleExportEmployeePayrollHistoryPdf(filter: EmployeePayrollHistoryReportFilterDto): Promise<void> {
  const blob = await exportEmployeePayrollHistoryPdf(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `EmployeePayrollHistory${suffix}.pdf`);
}

export async function handleExportAdjustmentsPdf(filter: AdjustmentReportFilterDto): Promise<void> {
  const blob = await exportAdjustmentPdf(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `Adjustments${suffix}.pdf`);
}

export async function handleExportTrendPdf(filter: PayrollTrendFilterDto): Promise<void> {
  const blob = await exportPayrollTrendPdf(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `PayrollTrend${suffix}.pdf`);
}

export async function handleExportReconciliationPdf(filter: PayrollReconciliationFilterDto): Promise<void> {
  const blob = await exportPayrollReconciliationPdf(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `PayrollReconciliation${suffix}.pdf`);
}

export async function handleExportComparisonPdf(filter: PayrollComparisonFilterDto): Promise<void> {
  const blob = await exportPayrollComparisonPdf(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `PayrollComparison${suffix}.pdf`);
}

export async function handleExportAttendanceDeductionsPdf(filter: AttendanceDeductionReportFilterDto): Promise<void> {
  const blob = await exportAttendanceDeductionPdf(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `AttendanceDeductions${suffix}.pdf`);
}

export async function handleExportBankTransferPdf(filter: BankTransferReportFilterDto): Promise<void> {
  const blob = await exportBankTransferPdf(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `BankTransfer${suffix}.pdf`);
}

export async function handleExportSalaryRecordsPdf(filter: SalaryRecordsExportFilter): Promise<void> {
  const blob = await exportSalaryRecordsPdf(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `SalaryRecords${suffix}.pdf`);
}

export async function handleExportBulkPayslipsPdf(
  ids: number[],
): Promise<BulkPayslipPdfExportResult> {
  const result = await exportBulkPayslipsPdf(ids);
  const now = new Date();
  const pad = (value: number) => value.toString().padStart(2, "0");
  const stamp =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `-${pad(now.getHours())}${pad(now.getMinutes())}`;
  triggerDownload(result.blob, `Payslips-bulk-${stamp}.pdf`);
  return result;
}
