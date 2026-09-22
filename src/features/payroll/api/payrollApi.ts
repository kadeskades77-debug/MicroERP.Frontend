import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  AdjustmentReportDto,
  AdjustmentReportFilterDto,
  AttendanceDeductionReportDto,
  AttendanceDeductionReportFilterDto,
  BankTransferReportDto,
  BankTransferReportFilterDto,
  CreatePayrollPeriodDto,
  EmployeePayrollHistoryReportDto,
  EmployeePayrollHistoryReportFilterDto,
  PayrollComparisonFilterDto,
  PayrollComparisonResultDto,
  PayrollDetailsDto,
  PayrollDetailsReportDto,
  PayrollDetailsReportFilterDto,
  PayrollListDto,
  PayrollPeriodDto,
  PayrollStatisticsDto,
  PayrollStatisticsFilterDto,
  PayrollSummaryReportDto,
  PayrollSummaryFilterDto,
  PayrollTrendDto,
  PayrollTrendFilterDto,
  PayrollValidationResult,
  PayslipDto,
  SalaryComponentReportDto,
  SalaryComponentReportFilterDto,
  UpdatePayrollPeriodDto,
} from "../types/payroll.types";

export async function getPayrollPeriods(): Promise<ApiResult<PayrollPeriodDto[]>> {
  const { data } = await apiClient.get<ApiResult<PayrollPeriodDto[]>>(
    "/payroll-queries/periods",
  );
  return data;
}

export async function createPayrollPeriod(
  dto: CreatePayrollPeriodDto,
): Promise<ApiResult<PayrollPeriodDto>> {
  const { data } = await apiClient.post<ApiResult<PayrollPeriodDto>>(
    "/Payroll/period",
    dto,
  );
  return data;
}

export async function updatePayrollPeriod(
  periodId: number,
  dto: UpdatePayrollPeriodDto,
): Promise<ApiResult> {
  const { data } = await apiClient.put<ApiResult>(
    `/Payroll/${periodId}`,
    dto,
  );
  return data;
}

export async function deletePayrollPeriod(
  periodId: number,
): Promise<ApiResult> {
  const { data } = await apiClient.delete<ApiResult>(
    `/Payroll/${periodId}`,
  );
  return data;
}

export async function generatePayroll(
  periodId: number,
): Promise<ApiResult> {
  const { data } = await apiClient.post<ApiResult>(
    `/Payroll/${periodId}/generate`,
  );
  return data;
}

export async function approvePayrollPeriod(
  periodId: number,
): Promise<ApiResult> {
  const { data } = await apiClient.post<ApiResult>(
    `/Payroll/${periodId}/approvePeriod`,
  );
  return data;
}

export async function approvePayroll(
  id: number,
): Promise<ApiResult> {
  const { data } = await apiClient.post<ApiResult>(
    `/Payroll/${id}/approve`,
  );
  return data;
}

export async function payPayrollPeriod(
  periodId: number,
): Promise<ApiResult> {
  const { data } = await apiClient.post<ApiResult>(
    `/Payroll/${periodId}/payPeriod`,
  );
  return data;
}

export async function payPayroll(
  id: number,
): Promise<ApiResult> {
  const { data } = await apiClient.post<ApiResult>(
    `/Payroll/${id}/pay`,
  );
  return data;
}

export async function closePayrollPeriod(
  periodId: number,
): Promise<ApiResult> {
  const { data } = await apiClient.post<ApiResult>(
    `/Payroll/${periodId}/close`,
  );
  return data;
}

export async function getPayrollsByPeriod(
  periodId: number,
): Promise<ApiResult<PayrollListDto[]>> {
  const { data } = await apiClient.get<ApiResult<PayrollListDto[]>>(
    `/payroll-queries/period/${periodId}`,
  );
  return data;
}

export async function getPayrollDetails(
  payrollId: number,
): Promise<ApiResult<PayrollDetailsDto>> {
  const { data } = await apiClient.get<ApiResult<PayrollDetailsDto>>(
    `/payroll-queries/${payrollId}`,
  );
  return data;
}

export async function getPayslip(
  id: number,
): Promise<ApiResult<PayslipDto>> {
  const { data } = await apiClient.get<ApiResult<PayslipDto>>(
    `/payroll-queries/${id}/payslip`,
  );
  return data;
}

export async function getPayrollSummary(
  filter: PayrollSummaryFilterDto,
): Promise<ApiResult<PayrollSummaryReportDto>> {
  const { data } = await apiClient.get<ApiResult<PayrollSummaryReportDto>>(
    "/payroll-reports/summary",
    { params: filter },
  );
  return data;
}

export async function getPayrollStatistics(
  filter: PayrollStatisticsFilterDto,
): Promise<ApiResult<PayrollStatisticsDto>> {
  const { data } = await apiClient.get<ApiResult<PayrollStatisticsDto>>(
    "/payroll-reports/statistics",
    { params: filter },
  );
  return data;
}

export async function getPayrollTrend(
  filter: PayrollTrendFilterDto,
): Promise<ApiResult<PayrollTrendDto[]>> {
  const { data } = await apiClient.get<ApiResult<PayrollTrendDto[]>>(
    "/payroll-reports/trend",
    { params: filter },
  );
  return data;
}

export async function getPayrollDetailsReport(
  filter: PayrollDetailsReportFilterDto,
): Promise<ApiResult<PayrollDetailsReportDto[]>> {
  const { data } = await apiClient.get<ApiResult<PayrollDetailsReportDto[]>>(
    "/payroll-reports/details",
    { params: filter },
  );
  return data;
}

export async function getEmployeePayrollHistoryReport(
  filter: EmployeePayrollHistoryReportFilterDto,
): Promise<ApiResult<EmployeePayrollHistoryReportDto[]>> {
  const { data } = await apiClient.get<ApiResult<EmployeePayrollHistoryReportDto[]>>(
    "/payroll-reports/history",
    { params: filter },
  );
  return data;
}

export async function getSalaryComponentReport(
  filter: SalaryComponentReportFilterDto,
): Promise<ApiResult<SalaryComponentReportDto[]>> {
  const { data } = await apiClient.get<ApiResult<SalaryComponentReportDto[]>>(
    "/payroll-reports/salary-components",
    { params: filter },
  );
  return data;
}

export async function getAdjustmentReport(
  filter: AdjustmentReportFilterDto,
): Promise<ApiResult<AdjustmentReportDto[]>> {
  const { data } = await apiClient.get<ApiResult<AdjustmentReportDto[]>>(
    "/payroll-reports/adjustments",
    { params: filter },
  );
  return data;
}

export async function getAttendanceDeductionReport(
  filter: AttendanceDeductionReportFilterDto,
): Promise<ApiResult<AttendanceDeductionReportDto[]>> {
  const { data } = await apiClient.get<ApiResult<AttendanceDeductionReportDto[]>>(
    "/payroll-reports/attendance-deductions",
    { params: filter },
  );
  return data;
}

export async function getBankTransferReport(
  filter: BankTransferReportFilterDto,
): Promise<ApiResult<BankTransferReportDto>> {
  const { data } = await apiClient.get<ApiResult<BankTransferReportDto>>(
    "/payroll-reports/bank-transfer",
    { params: filter },
  );
  return data;
}

// ── Reconciliation (Phase 9) ──────────────────────────────

export async function getPayrollReconciliation(
  filter: PayrollReconciliationFilterDto,
): Promise<ApiResult<PayrollReconciliationResultDto>> {
  const { data } = await apiClient.get<ApiResult<PayrollReconciliationResultDto>>(
    "/payroll-reports/reconciliation",
    { params: filter },
  );
  return data;
}

// ── Validation (Pre-Check) ───────────────────────────────────

export async function validatePayrollPeriod(
  periodId: number,
): Promise<ApiResult<PayrollValidationResult>> {
  const { data } = await apiClient.get<ApiResult<PayrollValidationResult>>(
    `/payroll-queries/validate/${periodId}`,
  );
  return data;
}

// ── Comparison (Phase 10) ───────────────────────────────────

export async function getPayrollComparison(
  filter: PayrollComparisonFilterDto,
): Promise<ApiResult<PayrollComparisonResultDto>> {
  const { data } = await apiClient.get<ApiResult<PayrollComparisonResultDto>>(
    "/payroll-reports/comparison",
    { params: filter },
  );
  return data;
}

// ── Export Functions (Excel) ─────────────────────────────────

export async function exportPayrollSummaryReport(
  filter: PayrollSummaryFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/export/payroll-summary", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportPayrollDetailsReport(
  filter: PayrollDetailsReportFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/export/payroll-details", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportEmployeePayrollHistoryReport(
  filter: EmployeePayrollHistoryReportFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/export/employee-payroll-history", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportPayrollStatisticsReport(
  filter: PayrollStatisticsFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/export/payroll-statistics", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportSalaryComponentReport(
  filter: SalaryComponentReportFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/export/salary-components", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportAttendanceDeductionReport(
  filter: AttendanceDeductionReportFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/export/attendance-deductions", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportAdjustmentReport(
  filter: AdjustmentReportFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/export/adjustments", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportBankTransferReport(
  filter: BankTransferReportFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/export/bank-transfer", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

// ── Export Functions (PDF) ───────────────────────────────────

export async function exportPayrollPayslipPdf(
  payrollId: number,
): Promise<Blob> {
  const { data } = await apiClient.get(`/payroll-reports/${payrollId}/payslip/pdf`, {
    responseType: "blob",
  });
  return data;
}

export async function exportPayrollSummaryPdf(
  filter: PayrollSummaryFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/summary/pdf", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportPayrollStatisticsPdf(
  filter: PayrollStatisticsFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/statistics/export-pdf", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportPayrollDetailsPdf(
  filter: PayrollDetailsReportFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/details/export-pdf", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportEmployeePayrollHistoryPdf(
  filter: EmployeePayrollHistoryReportFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/employee/History/export-pdf", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportAdjustmentPdf(
  filter: AdjustmentReportFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/exportPdf/adjustments", {
    params: filter,
    responseType: "blob",
  });
  return data;
}
