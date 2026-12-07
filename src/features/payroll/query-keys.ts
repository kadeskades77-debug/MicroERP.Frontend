import type {
  AdjustmentReportFilterDto,
  AttendanceDeductionReportFilterDto,
  BankTransferReportFilterDto,
  PayrollDetailsReportFilterDto,
  SalaryComponentReportFilterDto,
} from "./types/payroll.types";

export const payrollKeys = {
  all: ["payroll"] as const,
  periods: () => [...payrollKeys.all, "periods"] as const,
  byPeriod: (periodId: number) =>
    [...payrollKeys.all, "byPeriod", periodId] as const,
  detail: (payrollId: number) =>
    [...payrollKeys.all, "detail", payrollId] as const,
  paged: (filter: {
    status?: number;
    pageNumber: number;
    pageSize: number;
    periodId?: number;
    departmentId?: number;
  }) => [...payrollKeys.all, "paged", filter] as const,
  payslip: (payrollId: number) =>
    [...payrollKeys.all, "payslip", payrollId] as const,
  summary: (filter: { payrollPeriodId: number; departmentId?: number; status?: number }) =>
    [...payrollKeys.all, "summary", filter] as const,
  statistics: (filter: { payrollPeriodId: number; departmentId?: number }) =>
    [...payrollKeys.all, "statistics", filter] as const,
  trend: (filter: { year: number; departmentId?: number }) =>
    [...payrollKeys.all, "trend", filter] as const,
  validation: (periodId: number) =>
    [...payrollKeys.all, "validation", periodId] as const,
  comparison: (filter: { basePeriodId: number; comparisonPeriodId: number; departmentId?: number }) =>
    [...payrollKeys.all, "comparison", filter] as const,
  employeeHistoryReport: (filter: { employeeId: number; departmentId?: number }) =>
    [...payrollKeys.all, "employeeHistoryReport", filter] as const,
  auditHistory: (filter: {
    pageNumber: number;
    pageSize: number;
    action?: string;
    entityName?: string;
    fromDate?: string;
    toDate?: string;
  }) => [...payrollKeys.all, "auditHistory", filter] as const,
  auditHistoryRoot: () => [...payrollKeys.all, "auditHistory"] as const,
  reconciliation: (filter: { payrollPeriodId: number; departmentId?: number }) =>
    [...payrollKeys.all, "reconciliation", filter] as const,
  detailsReport: (filter: PayrollDetailsReportFilterDto) =>
    [...payrollKeys.all, "detailsReport", filter] as const,
  salaryComponentsReport: (filter: SalaryComponentReportFilterDto) =>
    [...payrollKeys.all, "salaryComponentsReport", filter] as const,
  adjustmentsReport: (filter: AdjustmentReportFilterDto) =>
    [...payrollKeys.all, "adjustmentsReport", filter] as const,
  attendanceDeductionsReport: (filter: AttendanceDeductionReportFilterDto) =>
    [...payrollKeys.all, "attendanceDeductionsReport", filter] as const,
  bankTransferReport: (filter: BankTransferReportFilterDto) =>
    [...payrollKeys.all, "bankTransferReport", filter] as const,
  my: {
    all: () => [...payrollKeys.all, "my"] as const,
    payslips: () => [...payrollKeys.my.all(), "payslips"] as const,
    payslip: (payrollId: number) =>
      [...payrollKeys.my.all(), "payslip", payrollId] as const,
  },
} as const;
