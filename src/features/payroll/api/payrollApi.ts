import { isAxiosError } from "axios";

import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult, PagedResult } from "../../../services/api/types";
import {
  normalizePayrollPeriodStatus,
  normalizePayrollStatus,
  normalizeAdjustmentType,
  normalizeLoanInstallmentStatus,
} from "../utils/payrollEnums";
import type {
  AdjustmentReportDto,
  AdjustmentReportFilterDto,
  AttendanceDeductionReportDto,
  AttendanceDeductionReportFilterDto,
  BankTransferEmployeeDto,
  BankTransferReportDto,
  BankTransferReportFilterDto,
  CreatePayrollPeriodDto,
  EmployeePayrollHistoryReportDto,
  EmployeePayrollHistoryReportFilterDto,
  EmployeePayrollHistoryReportResultDto,
  PayrollComparisonFilterDto,
  PayrollComparisonResultDto,
  PayrollDetailsDto,
  PayrollDetailsReportDto,
  PayrollDetailsReportFilterDto,
  PayrollListDto,
  PayrollPeriodDto,
  PayrollReconciliationFilterDto,
  PayrollReconciliationResultDto,
  PayrollStatisticsDto,
  PayrollStatisticsFilterDto,
  PayrollStatus,
  PayrollSummaryDto,
  PayrollSummaryReportDto,
  PayrollSummaryFilterDto,
  PayrollTrendDto,
  PayrollTrendFilterDto,
  PayrollValidationResult,
  PayslipDto,
  SalaryComponentReportDto,
  SalaryComponentReportFilterDto,
  UpdatePayrollPeriodDto,
  AdjustmentDetailDto,
  LoanInstallmentDetailDto,
} from "../types/payroll.types";

// ── Wire DTOs & response mappers (F-1) ─────────────────────
//
// The API serializes enums as strings; these wire types keep the raw
// string form visible at the boundary while the app DTOs stay numeric.

type PayrollPeriodWire = Omit<PayrollPeriodDto, "status"> & {
  status: PayrollPeriodDto["status"] | string;
};

type PayrollListWire = Omit<PayrollListDto, "status"> & {
  status: PayrollListDto["status"] | string;
};

type PayrollDetailsWire = Omit<PayrollDetailsDto, "status"> & {
  status: PayrollDetailsDto["status"] | string;
};

type PayrollSummaryWire = Omit<PayrollSummaryDto, "status"> & {
  status: PayrollSummaryDto["status"] | string;
};

type PayrollSummaryReportWire = Omit<PayrollSummaryReportDto, "payrolls"> & {
  payrolls: PayrollSummaryWire[];
};

type PayrollDetailsReportWire = Omit<PayrollDetailsReportDto, "status"> & {
  status: PayrollDetailsReportDto["status"] | string;
};

type EmployeePayrollHistoryReportWire = Omit<
  EmployeePayrollHistoryReportDto,
  "status"
> & {
  status: EmployeePayrollHistoryReportDto["status"] | string;
};

type EmployeePayrollHistoryReportResultWire = Omit<
  EmployeePayrollHistoryReportResultDto,
  "items"
> & {
  items: EmployeePayrollHistoryReportWire[];
};

type BankTransferEmployeeWire = Omit<BankTransferEmployeeDto, "status"> & {
  status: BankTransferEmployeeDto["status"] | string;
};

type BankTransferReportWire = Omit<BankTransferReportDto, "employees"> & {
  employees: BankTransferEmployeeWire[];
};

type AdjustmentDetailWire = Omit<AdjustmentDetailDto, "type"> & {
  type: AdjustmentDetailDto["type"] | string;
};

type LoanInstallmentDetailWire = Omit<LoanInstallmentDetailDto, "status"> & {
  status: LoanInstallmentDetailDto["status"] | string;
};

type PayrollReconciliationItemWire = Omit<
  PayrollReconciliationResultDto["employees"][number],
  "payrollStatus" | "adjustmentCheck" | "loanCheck"
> & {
  payrollStatus?:
    | PayrollReconciliationResultDto["employees"][number]["payrollStatus"]
    | string;
  adjustmentCheck?: Omit<
    NonNullable<
      PayrollReconciliationResultDto["employees"][number]["adjustmentCheck"]
    >,
    "unappliedItems"
  > & {
    unappliedItems: AdjustmentDetailWire[];
  };
  loanCheck?: Omit<
    NonNullable<
      PayrollReconciliationResultDto["employees"][number]["loanCheck"]
    >,
    "pendingItems"
  > & {
    pendingItems: LoanInstallmentDetailWire[];
  };
};

type PayrollReconciliationResultWire = Omit<
  PayrollReconciliationResultDto,
  "employees"
> & {
  employees: PayrollReconciliationItemWire[];
};

function mapPayrollPeriod(wire: PayrollPeriodWire): PayrollPeriodDto {
  return { ...wire, status: normalizePayrollPeriodStatus(wire.status) };
}

function mapPayrollList(wire: PayrollListWire): PayrollListDto {
  return { ...wire, status: normalizePayrollStatus(wire.status) };
}

function mapPayrollDetails(wire: PayrollDetailsWire): PayrollDetailsDto {
  return { ...wire, status: normalizePayrollStatus(wire.status) };
}

function mapPayrollSummary(wire: PayrollSummaryWire): PayrollSummaryDto {
  return { ...wire, status: normalizePayrollStatus(wire.status) };
}

function mapPayrollSummaryReport(
  wire: PayrollSummaryReportWire,
): PayrollSummaryReportDto {
  return {
    ...wire,
    payrolls: wire.payrolls.map(mapPayrollSummary),
  };
}

function mapPayrollDetailsReport(
  wire: PayrollDetailsReportWire,
): PayrollDetailsReportDto {
  return { ...wire, status: normalizePayrollStatus(wire.status) };
}

function mapEmployeePayrollHistoryReport(
  wire: EmployeePayrollHistoryReportWire,
): EmployeePayrollHistoryReportDto {
  return { ...wire, status: normalizePayrollStatus(wire.status) };
}

function mapBankTransferReport(
  wire: BankTransferReportWire,
): BankTransferReportDto {
  return {
    ...wire,
    employees: wire.employees.map(
      (employee): BankTransferEmployeeDto => ({
        ...employee,
        status: normalizePayrollStatus(employee.status),
      }),
    ),
  };
}

function mapAdjustmentDetail(wire: AdjustmentDetailWire): AdjustmentDetailDto {
  return { ...wire, type: normalizeAdjustmentType(wire.type) };
}

function mapLoanInstallmentDetail(
  wire: LoanInstallmentDetailWire,
): LoanInstallmentDetailDto {
  return { ...wire, status: normalizeLoanInstallmentStatus(wire.status) };
}

function mapPayrollReconciliation(
  wire: PayrollReconciliationResultWire,
): PayrollReconciliationResultDto {
  return {
    ...wire,
    employees: wire.employees.map((employee) => ({
      ...employee,
      payrollStatus: normalizePayrollStatus(employee.payrollStatus),
      adjustmentCheck: employee.adjustmentCheck
        ? {
            ...employee.adjustmentCheck,
            unappliedItems:
              employee.adjustmentCheck.unappliedItems.map(
                mapAdjustmentDetail,
              ),
          }
        : employee.adjustmentCheck,
      loanCheck: employee.loanCheck
        ? {
            ...employee.loanCheck,
            pendingItems:
              employee.loanCheck.pendingItems.map(mapLoanInstallmentDetail),
          }
        : employee.loanCheck,
    })),
  };
}

export async function getPayrollPeriods(): Promise<ApiResult<PayrollPeriodDto[]>> {
  const { data } = await apiClient.get<ApiResult<PayrollPeriodWire[]>>(
    "/payroll-queries/periods",
  );
  return {
    ...data,
    data: data.data ? data.data.map(mapPayrollPeriod) : null,
  };
}

export async function createPayrollPeriod(
  dto: CreatePayrollPeriodDto,
): Promise<ApiResult<PayrollPeriodDto>> {
  const { data } = await apiClient.post<ApiResult<PayrollPeriodWire>>(
    "/Payroll/period",
    dto,
  );
  return {
    ...data,
    data: data.data ? mapPayrollPeriod(data.data) : null,
  };
}

export async function updatePayrollPeriod(
  periodId: number,
  dto: UpdatePayrollPeriodDto,
): Promise<ApiResult<void>> {
  const { data } = await apiClient.put<ApiResult<void>>(
    `/Payroll/${periodId}`,
    dto,
  );
  return data;
}

export async function deletePayrollPeriod(
  periodId: number,
): Promise<ApiResult<void>> {
  const { data } = await apiClient.delete<ApiResult<void>>(
    `/Payroll/${periodId}`,
  );
  return data;
}

export async function generatePayroll(
  periodId: number,
): Promise<ApiResult<void>> {
  const { data } = await apiClient.post<ApiResult<void>>(
    `/Payroll/${periodId}/generate`,
  );
  return data;
}

export async function approvePayrollPeriod(
  periodId: number,
): Promise<ApiResult<void>> {
  const { data } = await apiClient.post<ApiResult<void>>(
    `/Payroll/${periodId}/approvePeriod`,
  );
  return data;
}

export async function approvePayroll(
  id: number,
): Promise<ApiResult<void>> {
  const { data } = await apiClient.post<ApiResult<void>>(
    `/Payroll/${id}/approve`,
  );
  return data;
}

export async function rejectPayroll(
  id: number,
): Promise<ApiResult<void>> {
  const { data } = await apiClient.post<ApiResult<void>>(
    `/Payroll/${id}/reject`,
  );
  return data;
}

export async function rejectPayrollPeriod(
  periodId: number,
): Promise<ApiResult<void>> {
  const { data } = await apiClient.post<ApiResult<void>>(
    `/Payroll/${periodId}/rejectPeriod`,
  );
  return data;
}

export async function payPayrollPeriod(
  periodId: number,
): Promise<ApiResult<void>> {
  const { data } = await apiClient.post<ApiResult<void>>(
    `/Payroll/${periodId}/payPeriod`,
  );
  return data;
}

export async function payPayroll(
  id: number,
): Promise<ApiResult<void>> {
  const { data } = await apiClient.post<ApiResult<void>>(
    `/Payroll/${id}/pay`,
  );
  return data;
}

export async function closePayrollPeriod(
  periodId: number,
): Promise<ApiResult<void>> {
  const { data } = await apiClient.post<ApiResult<void>>(
    `/Payroll/${periodId}/close`,
  );
  return data;
}

export async function reopenPayrollPeriod(
  periodId: number,
): Promise<ApiResult<void>> {
  const { data } = await apiClient.post<ApiResult<void>>(
    `/Payroll/${periodId}/reopen`,
  );
  return data;
}

export async function getPayrollsByPeriod(
  periodId: number,
): Promise<ApiResult<PayrollListDto[]>> {
  const { data } = await apiClient.get<ApiResult<PayrollListWire[]>>(
    `/payroll-queries/period/${periodId}`,
  );
  return {
    ...data,
    data: data.data ? data.data.map(mapPayrollList) : null,
  };
}

export interface PayrollsPagedFilter {
  status?: PayrollStatus;
  periodId?: number;
  departmentId?: number;
  pageNumber: number;
  pageSize: number;
}

export type SalaryRecordsExportFilter = Pick<
  PayrollsPagedFilter,
  "status" | "periodId" | "departmentId"
>;

type PayrollsPagedWire = {
  id: number;
  employeeId: number;
  employeeName: string;
  department: string | null;
  payrollPeriodId: number;
  period: string;
  grossSalary: number;
  totalAllowances: number;
  totalDeductions: number;
  netSalary: number;
  status: PayrollListDto["status"] | string;
};

function mapPagedPayroll(wire: PayrollsPagedWire): PayrollListDto {
  return {
    id: wire.id,
    employeeId: wire.employeeId,
    employeeName: wire.employeeName,
    department: wire.department ?? null,
    periodId: wire.payrollPeriodId,
    periodName: wire.period,
    status: normalizePayrollStatus(wire.status),
    grossSalary: wire.grossSalary,
    totalAllowances: wire.totalAllowances,
    totalOvertime: 0,
    totalDeductions: wire.totalDeductions,
    netSalary: wire.netSalary,
  };
}

export async function getPayrollsPaged(
  filter: PayrollsPagedFilter,
): Promise<ApiResult<PagedResult<PayrollListDto>>> {
  const { data } = await apiClient.get<
    ApiResult<PagedResult<PayrollsPagedWire>>
  >("/payroll-queries", {
    params: {
      ...(filter.status != null ? { Status: filter.status } : {}),
      ...(filter.periodId != null ? { PeriodId: filter.periodId } : {}),
      ...(filter.departmentId != null
        ? { DepartmentId: filter.departmentId }
        : {}),
      PageNumber: filter.pageNumber,
      PageSize: filter.pageSize,
    },
  });
  return {
    ...data,
    data: data.data
      ? { ...data.data, items: data.data.items.map(mapPagedPayroll) }
      : null,
  };
}

export async function getPayrollDetails(
  payrollId: number,
): Promise<ApiResult<PayrollDetailsDto>> {
  const { data } = await apiClient.get<ApiResult<PayrollDetailsWire>>(
    `/payroll-queries/${payrollId}`,
  );
  return {
    ...data,
    data: data.data ? mapPayrollDetails(data.data) : null,
  };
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
  const { data } = await apiClient.get<ApiResult<PayrollSummaryReportWire>>(
    "/payroll-reports/summary",
    { params: filter },
  );
  return {
    ...data,
    data: data.data ? mapPayrollSummaryReport(data.data) : null,
  };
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
): Promise<ApiResult<PayrollDetailsReportDto>> {
  const { data } = await apiClient.get<ApiResult<PayrollDetailsReportWire>>(
    "/payroll-reports/details",
    { params: filter },
  );
  return {
    ...data,
    data: data.data ? mapPayrollDetailsReport(data.data) : null,
  };
}

export async function getEmployeePayrollHistoryReport(
  filter: EmployeePayrollHistoryReportFilterDto,
): Promise<ApiResult<EmployeePayrollHistoryReportResultDto>> {
  const { data } = await apiClient.get<
    ApiResult<EmployeePayrollHistoryReportResultWire>
  >("/payroll-reports/history", { params: filter });
  return {
    ...data,
    data: data.data
      ? {
          ...data.data,
          items: data.data.items.map(mapEmployeePayrollHistoryReport),
        }
      : null,
  };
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
  const { data } = await apiClient.get<ApiResult<BankTransferReportWire>>(
    "/payroll-reports/bank-transfer",
    { params: filter },
  );
  return {
    ...data,
    data: data.data ? mapBankTransferReport(data.data) : null,
  };
}

// ── Reconciliation (Phase 9) ──────────────────────────────

export async function getPayrollReconciliation(
  filter: PayrollReconciliationFilterDto,
): Promise<ApiResult<PayrollReconciliationResultDto>> {
  const { data } = await apiClient.get<
    ApiResult<PayrollReconciliationResultWire>
  >("/payroll-reports/reconciliation", { params: filter });
  return {
    ...data,
    data: data.data ? mapPayrollReconciliation(data.data) : null,
  };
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

export async function exportPayrollTrendReport(
  filter: PayrollTrendFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/export/payroll-trend", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportPayrollReconciliationReport(
  filter: PayrollReconciliationFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/export/reconciliation", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportPayrollComparisonReport(
  filter: PayrollComparisonFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/export/comparison", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportSalaryRecordsExcel(
  filter: SalaryRecordsExportFilter,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/export/salary-records", {
    params: {
      ...(filter.status != null ? { Status: filter.status } : {}),
      ...(filter.periodId != null ? { PeriodId: filter.periodId } : {}),
      ...(filter.departmentId != null
        ? { DepartmentId: filter.departmentId }
        : {}),
    },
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

export async function exportPayrollTrendPdf(
  filter: PayrollTrendFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/trend/pdf", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportPayrollReconciliationPdf(
  filter: PayrollReconciliationFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/reconciliation/pdf", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportPayrollComparisonPdf(
  filter: PayrollComparisonFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/comparison/pdf", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportAttendanceDeductionPdf(
  filter: AttendanceDeductionReportFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/attendance-deductions/pdf", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportBankTransferPdf(
  filter: BankTransferReportFilterDto,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/bank-transfer/pdf", {
    params: filter,
    responseType: "blob",
  });
  return data;
}

export async function exportSalaryRecordsPdf(
  filter: SalaryRecordsExportFilter,
): Promise<Blob> {
  const { data } = await apiClient.get("/payroll-reports/salary-records/pdf", {
    params: {
      ...(filter.status != null ? { Status: filter.status } : {}),
      ...(filter.periodId != null ? { PeriodId: filter.periodId } : {}),
      ...(filter.departmentId != null
        ? { DepartmentId: filter.departmentId }
        : {}),
    },
    responseType: "blob",
  });
  return data;
}

export interface BulkPayslipPdfExportResult {
  blob: Blob;
  requested: number;
  exported: number;
  skipped: number;
  skippedIds: number[];
}

function readBulkHeader(
  headers: Record<string, unknown>,
  name: string,
): string | undefined {
  const value = headers[name] ?? headers[name.toLowerCase()];
  return typeof value === "string" ? value : undefined;
}

function parseBulkNumber(value: string | undefined, fallback: number): number {
  const parsed = value === undefined ? Number.NaN : Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

export async function exportBulkPayslipsPdf(
  ids: number[],
): Promise<BulkPayslipPdfExportResult> {
  try {
    const response = await apiClient.post(
      "/payroll-reports/payslips/pdf/bulk",
      { ids },
      { responseType: "blob" },
    );

    const headers = response.headers as Record<string, unknown>;
    const requested = parseBulkNumber(
      readBulkHeader(headers, "x-bulk-payslips-requested"),
      ids.length,
    );
    const exported = parseBulkNumber(
      readBulkHeader(headers, "x-bulk-payslips-exported"),
      requested,
    );
    const skipped = parseBulkNumber(
      readBulkHeader(headers, "x-bulk-payslips-skipped"),
      Math.max(0, requested - exported),
    );
    const skippedIds = (
      readBulkHeader(headers, "x-bulk-payslips-skipped-ids") ?? ""
    )
      .split(",")
      .map((part) => Number(part.trim()))
      .filter((value) => Number.isInteger(value) && value > 0);

    return {
      blob: response.data,
      requested,
      exported,
      skipped,
      skippedIds,
    };
  } catch (error) {
    if (isAxiosError(error) && error.response?.data instanceof Blob) {
      try {
        const text = await error.response.data.text();
        const parsed: unknown = JSON.parse(text);
        if (parsed && typeof parsed === "object") {
          (error.response as { data: unknown }).data = parsed;
        }
      } catch {
        return Promise.reject(error);
      }
    }
    throw error;
  }
}
