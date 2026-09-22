export const AdjustmentType = {
  Bonus: 1,
  Deduction: 2,
} as const;

export type AdjustmentType =
  (typeof AdjustmentType)[keyof typeof AdjustmentType];

export interface PayrollAdjustmentDto {
  id: number;
  employeeId: number;
  employeeName: string;
  payrollPeriodId: number;
  salaryComponentId: number;
  salaryComponentCode: string;
  type: AdjustmentType;
  title: string;
  notes: string | null;
  amount: number;
  isApplied: boolean;
}

export interface CreatePayrollAdjustmentDto {
  employeeId: number;
  payrollPeriodId: number;
  salaryComponentId: number;
  type: AdjustmentType;
  title: string;
  notes?: string;
  amount: number;
}

export interface CreatePayrollAdjustmentForAllEmployeesDto {
  payrollPeriodId: number;
  salaryComponentId: number;
  type: AdjustmentType;
  title: string;
  notes?: string;
  amount: number;
}

export interface UpdatePayrollAdjustmentDto {
  title: string;
  notes?: string;
  amount: number;
}

export interface PayrollAdjustmentFilterDto {
  employeeId?: number;
  payrollPeriodId?: number;
  type?: AdjustmentType;
  search?: string;
  pageNumber?: number;
  pageSize?: number;
}
