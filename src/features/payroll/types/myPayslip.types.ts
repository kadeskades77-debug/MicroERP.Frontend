import type { PayrollStatus } from "./payroll.types";

export interface MyPayslipListItemDto {
  payrollId: number;
  year: number;
  month: number;
  startDate: string;
  endDate: string;
  grossSalary: number;
  netSalary: number;
  status: PayrollStatus | string;
  paidOn: string | null;
}

export interface MyPayslipItemLineDto {
  id: number;
  salaryComponentId: number | null;
  itemName: string;
  description: string | null;
  type: string | number;
  amount: number;
  source: string | number;
}

export interface MyPayslipDto {
  payrollId: number;
  employeeName: string;
  department: string;
  year: number;
  month: number;
  startDate: string;
  endDate: string;
  grossSalary: number;
  totalAllowances: number;
  totalOvertime: number;
  totalDeductions: number;
  netSalary: number;
  status: PayrollStatus | string;
  approvedOn: string | null;
  paidOn: string | null;
  bankName: string | null;
  bankAccountNumber: string | null;
  iban: string | null;
  items: MyPayslipItemLineDto[];
}
