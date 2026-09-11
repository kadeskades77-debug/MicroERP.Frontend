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
