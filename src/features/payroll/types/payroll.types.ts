export const PayrollStatus = {
  Draft: 1,
  Calculated: 2,
  Approved: 3,
  Paid: 4,
} as const;

export type PayrollStatus = (typeof PayrollStatus)[keyof typeof PayrollStatus];

export const PayrollPeriodStatus = {
  Open: 1,
  Closed: 2,
} as const;

export type PayrollPeriodStatus = (typeof PayrollPeriodStatus)[keyof typeof PayrollPeriodStatus];

export interface PayrollPeriodDto {
  id: number;
  year: number;
  month: number;
  status: PayrollPeriodStatus;
  startDate: string;
  endDate: string;
}

export interface CreatePayrollPeriodDto {
  year: number;
  month: number;
  startDate: string;
  endDate: string;
}

export interface UpdatePayrollPeriodDto {
  startDate: string;
  endDate: string;
}

export interface PayrollListDto {
  id: number;
  employeeId: number;
  employeeName: string;
  periodId: number;
  periodName: string;
  status: PayrollStatus;
  grossSalary: number;
  totalAllowances: number;
  totalOvertime: number;
  totalDeductions: number;
  netSalary: number;
}

export interface PayrollFilterDto {
  search?: string;
  status?: PayrollStatus;
  periodId?: number;
  sortBy?: string;
  descending?: boolean;
  pageNumber: number;
  pageSize: number;
}

export interface PayrollItemDto {
  id: number;
  name: string;
  amount: number;
  source: string;
}

export interface PayrollDetailsDto {
  id: number;
  employeeId: number;
  employeeName: string;
  departmentName: string;
  positionName: string;
  periodId: number;
  periodName: string;
  status: PayrollStatus;
  basicSalary: number;
  grossSalary: number;
  totalAllowances: number;
  totalOvertime: number;
  totalDeductions: number;
  netSalary: number;
  bankName: string | null;
  bankAccountNumber: string | null;
  items: PayrollItemDto[];
}

export interface PayslipDto {
  id: number;
  employeeId: number;
  employeeName: string;
  departmentName: string;
  positionName: string;
  periodId: number;
  periodName: string;
  year: number;
  month: number;
  basicSalary: number;
  grossSalary: number;
  totalAllowances: number;
  totalOvertime: number;
  totalDeductions: number;
  netSalary: number;
  bankName: string | null;
  bankAccountNumber: string | null;
  items: PayrollItemDto[];
}

export interface PayrollSummaryDto {
  payrollId: number;
  employeeId: number;
  employeeName: string;
  department: string;
  grossSalary: number;
  totalAllowances: number;
  totalOvertime: number;
  totalDeductions: number;
  netSalary: number;
  status: PayrollStatus;
}

export interface PayrollSummaryReportDto {
  year: number;
  month: number;
  payrolls: PayrollSummaryDto[];
  employeesCount: number;
  totalGrossSalary: number;
  totalAllowances: number;
  totalOvertime: number;
  totalDeductions: number;
  totalNetSalary: number;
}

export interface PayrollStatisticsDto {
  payrollPeriodId: number;
  period: string;
  employeesCount: number;
  draftEmployeesCount: number;
  calculatedEmployeesCount: number;
  paidEmployeesCount: number;
  approvedEmployeesCount: number;
  totalGrossSalary: number;
  totalAllowances: number;
  totalOvertime: number;
  totalDeductions: number;
  totalNetSalary: number;
  averageNetSalary: number;
  highestNetSalary: number;
  lowestNetSalary: number;
}

export interface PayrollTrendDto {
  payrollPeriodId: number;
  period: string;
  totalGrossSalary: number;
  totalNetSalary: number;
  totalDeductions: number;
  totalOvertime: number;
}

export interface PayrollSummaryFilterDto {
  payrollPeriodId: number;
  departmentId?: number;
  status?: PayrollStatus;
}

export interface PayrollStatisticsFilterDto {
  payrollPeriodId: number;
  departmentId?: number;
}

export interface PayrollTrendFilterDto {
  year: number;
  departmentId?: number;
}

// ── Report DTOs ──────────────────────────────────────────────

export interface PayrollDetailsReportDto {
  id: number;
  employeeId: number;
  employeeName: string;
  departmentName: string;
  positionName: string;
  periodId: number;
  periodName: string;
  status: PayrollStatus;
  basicSalary: number;
  grossSalary: number;
  totalAllowances: number;
  totalOvertime: number;
  totalDeductions: number;
  netSalary: number;
}

export interface PayrollDetailsReportFilterDto {
  payrollPeriodId: number;
  departmentId?: number;
  employeeId?: number;
  status?: PayrollStatus;
}

export interface EmployeePayrollHistoryReportDto {
  id: number;
  employeeId: number;
  employeeName: string;
  departmentName: string;
  positionName: string;
  periodId: number;
  periodName: string;
  status: PayrollStatus;
  grossSalary: number;
  totalAllowances: number;
  totalOvertime: number;
  totalDeductions: number;
  netSalary: number;
}

export interface EmployeePayrollHistoryReportFilterDto {
  employeeId: number;
  departmentId?: number;
}

export interface SalaryComponentReportDto {
  componentName: string;
  componentType: string;
  employeesCount: number;
  totalAmount: number;
  averageAmount: number;
}

export interface SalaryComponentReportFilterDto {
  payrollPeriodId: number;
  departmentId?: number;
}

export interface AdjustmentReportDto {
  id: number;
  employeeId: number;
  employeeName: string;
  departmentName: string;
  title: string;
  type: string;
  amount: number;
  notes: string;
  salaryComponentName: string | null;
  periodName: string;
}

export interface AdjustmentReportFilterDto {
  payrollPeriodId: number;
  departmentId?: number;
  employeeId?: number;
  type?: string;
}

export interface AttendanceDeductionReportDto {
  employeeId: number;
  employeeName: string;
  departmentName: string;
  periodName: string;
  lateDeduction: number;
  absentDeduction: number;
  earlyLeaveDeduction: number;
  lostTimeDeduction: number;
  totalAttendanceDeduction: number;
}

export interface AttendanceDeductionReportFilterDto {
  payrollPeriodId: number;
  departmentId?: number;
  employeeId?: number;
}

export interface BankTransferEmployeeDto {
  payrollId: number;
  employeeId: number;
  employeeName: string;
  bankName: string | null;
  accountNumber: string | null;
  iban: string | null;
  amount: number;
  status: PayrollStatus;
}

export interface BankTransferReportDto {
  payrollPeriodId: number;
  period: string;
  employeesCount: number;
  totalTransferAmount: number;
  employees: BankTransferEmployeeDto[];
}

export interface BankTransferReportFilterDto {
  payrollPeriodId: number;
  departmentId?: number;
  status?: PayrollStatus;
}

// ── Payroll Validation (Pre-Check) ──────────────────────────

export const ValidationSeverity = {
  Error: "Error",
  Warning: "Warning",
  Passed: "Passed",
} as const;

export type ValidationSeverity =
  (typeof ValidationSeverity)[keyof typeof ValidationSeverity];

export const ValidationCategory = {
  Period: "Period",
  Employee: "Employee",
  BankAccount: "BankAccount",
  Salary: "Salary",
  Attendance: "Attendance",
  Overtime: "Overtime",
  Leave: "Leave",
  Loan: "Loan",
  Adjustment: "Adjustment",
} as const;

export type ValidationCategory =
  (typeof ValidationCategory)[keyof typeof ValidationCategory];

export interface PayrollValidationIssue {
  code: string;
  severity: ValidationSeverity;
  message: string;
  category: ValidationCategory;
  employeeId?: number;
  employeeName?: string;
}

export interface PayrollValidationResult {
  periodId: number;
  periodName: string;
  isValid: boolean;
  errors: PayrollValidationIssue[];
  warnings: PayrollValidationIssue[];
  passed: PayrollValidationIssue[];
  summary: {
    totalChecked: number;
    errorCount: number;
    warningCount: number;
    passedCount: number;
  };
  validatedAt: string;
}

// ── Payroll Comparison & Variance ───────────────────────────

export interface PayrollComparisonFilterDto {
  basePeriodId: number;
  comparisonPeriodId: number;
  departmentId?: number;
}

export interface PayrollComparisonPeriodDto {
  periodId: number;
  periodName: string;
  year: number;
  month: number;
  employeesCount: number;
}

export interface PayrollComparisonMetricDto {
  metricName: string;
  baseValue: number;
  comparisonValue: number;
  absoluteVariance: number;
  percentageVariance: number | null;
}

export const ComparisonStatus = {
  Added: "Added",
  Removed: "Removed",
  Changed: "Changed",
  Unchanged: "Unchanged",
} as const;

export type ComparisonStatus = (typeof ComparisonStatus)[keyof typeof ComparisonStatus];

export interface PayrollComparisonEmployeeDto {
  employeeId: number;
  employeeName: string;
  department: string;
  comparisonStatus: ComparisonStatus;
  baseGrossSalary: number | null;
  comparisonGrossSalary: number | null;
  grossSalaryVariance: number | null;
  baseTotalAllowances: number | null;
  comparisonTotalAllowances: number | null;
  allowancesVariance: number | null;
  baseTotalOvertime: number | null;
  comparisonTotalOvertime: number | null;
  overtimeVariance: number | null;
  baseTotalDeductions: number | null;
  comparisonTotalDeductions: number | null;
  deductionsVariance: number | null;
  baseNetSalary: number | null;
  comparisonNetSalary: number | null;
  netSalaryVariance: number | null;
  netSalaryPercentageVariance: number | null;
}

export interface PayrollComparisonSummaryDto {
  addedEmployeesCount: number;
  removedEmployeesCount: number;
  changedEmployeesCount: number;
  unchangedEmployeesCount: number;
  totalCommonEmployees: number;
}

export interface PayrollComparisonResultDto {
  basePeriod: PayrollComparisonPeriodDto;
  comparisonPeriod: PayrollComparisonPeriodDto;
  aggregateMetrics: PayrollComparisonMetricDto[];
  employeeComparisons: PayrollComparisonEmployeeDto[];
  summary: PayrollComparisonSummaryDto;
  comparedAt: string;
}

// ── Payroll Reconciliation (Phase 9) ───────────────────────

export interface PayrollReconciliationFilterDto {
  payrollPeriodId: number;
  departmentId?: number;
}

export interface PayrollReconciliationSummaryDto {
  totalExpectedEmployees: number;
  totalPayrollRecords: number;
  matchedCount: number;
  mismatchedCount: number;
  missingRecordsCount: number;
  duplicateRecordsCount: number;
  totalErrors: number;
  totalWarnings: number;
  aggregateGrossSalary: number;
  aggregateAllowances: number;
  aggregateOvertime: number;
  aggregateDeductions: number;
  aggregateNetSalary: number;
  aggregateBankTransferAmount: number;
}

export interface ReconciliationIssueDto {
  code: string;
  severity: string;
  category: string;
  message: string;
  employeeId?: number;
  employeeName?: string;
  payrollId?: number;
}

export interface PayrollArithmeticCheckDto {
  persistedGrossSalary: number;
  persistedTotalOvertime: number;
  persistedTotalDeductions: number;
  persistedNetSalary: number;
  expectedNetSalary: number;
  difference: number;
  isMatch: boolean;
}

export interface PayrollItemCheckDto {
  sumOfAllowanceItems: number;
  persistedTotalAllowances: number;
  allowanceDifference: number;
  sumOfDeductionItems: number;
  persistedTotalDeductions: number;
  deductionDifference: number;
  sumOfOvertimeItems: number;
  persistedTotalOvertime: number;
  overtimeDifference: number;
  allowancesMatch: boolean;
  deductionsMatch: boolean;
  overtimeMatch: boolean;
}

export interface BankTransferCheckDto {
  persistedNetSalary: number;
  transferAmount: number;
  difference: number;
  isMatch: boolean;
  hasBankAccount: boolean;
}

export interface AdjustmentDetailDto {
  adjustmentId: number;
  title: string;
  type: number;
  amount: number;
}

export interface AdjustmentCheckDto {
  totalAdjustments: number;
  appliedAdjustments: number;
  unappliedAdjustments: number;
  totalAdjustmentAmount: number;
  appliedAdjustmentAmount: number;
  unappliedItems: AdjustmentDetailDto[];
}

export interface LoanInstallmentDetailDto {
  loanId: number;
  loanTitle: string;
  installmentNumber: number;
  amount: number;
  status: number;
}

export interface LoanCheckDto {
  totalActiveLoans: number;
  pendingInstallments: number;
  appliedInstallments: number;
  totalPendingAmount: number;
  pendingItems: LoanInstallmentDetailDto[];
}

export interface AttendanceCheckDto {
  totalAttendanceDeductionItems: number;
  totalAttendanceDeductionAmount: number;
  hasAttendanceData: boolean;
}

export interface PayrollReconciliationItemDto {
  employeeId: number;
  employeeName: string;
  department: string;
  payrollId?: number;
  payrollStatus?: PayrollStatus;
  grossSalary?: number;
  totalAllowances?: number;
  totalOvertime?: number;
  totalDeductions?: number;
  netSalary?: number;
  bankTransferAmount?: number;
  reconciliationStatus: string;
  errorCount: number;
  warningCount: number;
  arithmeticCheck?: PayrollArithmeticCheckDto;
  itemCheck?: PayrollItemCheckDto;
  bankTransferCheck?: BankTransferCheckDto;
  adjustmentCheck?: AdjustmentCheckDto;
  loanCheck?: LoanCheckDto;
  attendanceCheck?: AttendanceCheckDto;
  issues: ReconciliationIssueDto[];
}

export interface PayrollReconciliationResultDto {
  periodId: number;
  periodName: string;
  periodStatus: PayrollPeriodStatus;
  summary: PayrollReconciliationSummaryDto;
  employees: PayrollReconciliationItemDto[];
  issues: ReconciliationIssueDto[];
  reconciledAt: string;
}
