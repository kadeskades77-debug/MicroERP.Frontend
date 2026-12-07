export const AdjustmentType = {
  Bonus: 1,
  Deduction: 2,
} as const;

export type AdjustmentType =
  (typeof AdjustmentType)[keyof typeof AdjustmentType];

export const PayrollAdjustmentTargetingMode = {
  AllActiveEmployees: 1,
  SelectedEmployees: 2,
} as const;

export type PayrollAdjustmentTargetingMode =
  (typeof PayrollAdjustmentTargetingMode)[keyof typeof PayrollAdjustmentTargetingMode];

export interface PayrollAdjustmentDto {
  id: number;
  employeeId: number;
  employeeName: string;
  payrollPeriodId: number;
  salaryComponentId: number;
  salaryComponentCode: string;
  type: AdjustmentType | null;
  title: string;
  notes: string | null;
  amount: number;
  isApplied: boolean;
}

export interface CreatePayrollAdjustmentDto {
  employeeId: number;
  payrollPeriodId: number;
  salaryComponentId: number | null;
  type: AdjustmentType;
  title: string;
  notes?: string;
  amount: number;
}

export interface CreatePayrollAdjustmentForAllEmployeesDto {
  payrollPeriodId: number;
  salaryComponentId: number | null;
  type: AdjustmentType;
  title: string;
  notes?: string;
  amount: number;
  targetingMode: PayrollAdjustmentTargetingMode;
  employeeIds?: number[] | null;
}

export interface BatchAdjustmentSkipDto {
  employeeId: number;
  reason: string;
}

export interface BatchAdjustmentResultDto {
  targetingMode: PayrollAdjustmentTargetingMode | null;
  requestedCount: number;
  skippedDuplicateCount: number;
  createdCount: number;
  created: PayrollAdjustmentDto[];
  skipped: BatchAdjustmentSkipDto[];
}

export interface UpdatePayrollAdjustmentDto {
  title: string;
  notes?: string;
  amount: number;
}

export interface PayrollAdjustmentFilterDto {
  employeeId?: number;
  payrollPeriodId?: number;
  year?: number;
  periodStatus?: number;
  departmentId?: number;
  type?: AdjustmentType;
  search?: string;
  pageNumber?: number;
  pageSize?: number;
}
