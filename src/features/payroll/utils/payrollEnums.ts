import type {
  PayrollPeriodStatus,
  PayrollStatus,
} from "../types/payroll.types";
import type {
  EarlyRepaymentStatus,
  LoanInstallmentStatus,
  LoanStatus,
} from "../setup/types/employeeLoan.types";
import type {
  AdjustmentType,
  PayrollAdjustmentTargetingMode,
} from "../setup/types/payrollAdjustment.types";
import {
  SalaryComponentType,
  type CalculationType,
} from "../setup/types/salaryComponent.types";

// =========================================================
// Wire → internal enum normalization (F-1)
//
// The API serializes enums as strings (`"Open"`, `"Approved"`, ...)
// because the backend registers a global JsonStringEnumConverter,
// while the frontend keeps numeric enum constants internally.
// These maps contain only verified backend enum member names.
// Unknown values normalize to null and never become a valid status.
// =========================================================

export const PAYROLL_STATUS_BY_NAME: Record<string, PayrollStatus> = {
  Draft: 1,
  Calculated: 2,
  Approved: 3,
  Paid: 4,
};

export const PAYROLL_PERIOD_STATUS_BY_NAME: Record<
  string,
  PayrollPeriodStatus
> = {
  Open: 1,
  Closed: 2,
};

export const LOAN_STATUS_BY_NAME: Record<string, LoanStatus> = {
  Active: 1,
  Completed: 2,
  Suspended: 3,
  Cancelled: 4,
};

export const LOAN_INSTALLMENT_STATUS_BY_NAME: Record<
  string,
  LoanInstallmentStatus
> = {
  Pending: 1,
  Applied: 2,
  Paid: 3,
  Skipped: 4,
  Cancelled: 5,
  PaidEarly: 6,
};

export const EARLY_REPAYMENT_STATUS_BY_NAME: Record<
  string,
  EarlyRepaymentStatus
> = {
  Pending: 1,
  Approved: 2,
};

export const ADJUSTMENT_TYPE_BY_NAME: Record<string, AdjustmentType> = {
  Bonus: 1,
  Deduction: 2,
};

export const ADJUSTMENT_TARGETING_MODE_BY_NAME: Record<
  string,
  PayrollAdjustmentTargetingMode
> = {
  AllActiveEmployees: 1,
  SelectedEmployees: 2,
};

export const SALARY_COMPONENT_TYPE_BY_NAME: Record<
  string,
  SalaryComponentType
> = {
  Basic: 1,
  Allowance: 2,
  Deduction: 3,
};

export const CALCULATION_TYPE_BY_NAME: Record<string, CalculationType> = {
  FixedAmount: 1,
  Percentage: 2,
};

function normalizeEnumValue<T extends number>(
  value: T | string | null | undefined,
  byName: Record<string, T>,
): T | null {
  if (value == null) return null;

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  const trimmed = value.trim();
  if (trimmed === "") return null;

  const named = byName[trimmed];
  if (named !== undefined) return named;

  const numeric = Number(trimmed);
  return Number.isFinite(numeric) ? (numeric as T) : null;
}

export function normalizePayrollStatus(
  value: PayrollStatus | string | null | undefined,
): PayrollStatus | null {
  return normalizeEnumValue(value, PAYROLL_STATUS_BY_NAME);
}

export function normalizePayrollPeriodStatus(
  value: PayrollPeriodStatus | string | null | undefined,
): PayrollPeriodStatus | null {
  return normalizeEnumValue(value, PAYROLL_PERIOD_STATUS_BY_NAME);
}

export function normalizeLoanStatus(
  value: LoanStatus | string | null | undefined,
): LoanStatus | null {
  return normalizeEnumValue(value, LOAN_STATUS_BY_NAME);
}

export function normalizeLoanInstallmentStatus(
  value: LoanInstallmentStatus | string | null | undefined,
): LoanInstallmentStatus | null {
  return normalizeEnumValue(value, LOAN_INSTALLMENT_STATUS_BY_NAME);
}

export function normalizeEarlyRepaymentStatus(
  value: EarlyRepaymentStatus | string | null | undefined,
): EarlyRepaymentStatus | null {
  return normalizeEnumValue(value, EARLY_REPAYMENT_STATUS_BY_NAME);
}

export function normalizeAdjustmentType(
  value: AdjustmentType | string | null | undefined,
): AdjustmentType | null {
  return normalizeEnumValue(value, ADJUSTMENT_TYPE_BY_NAME);
}

export function normalizeAdjustmentTargetingMode(
  value: PayrollAdjustmentTargetingMode | string | null | undefined,
): PayrollAdjustmentTargetingMode | null {
  return normalizeEnumValue(value, ADJUSTMENT_TARGETING_MODE_BY_NAME);
}

export function normalizeSalaryComponentType(
  value: SalaryComponentType | string | null | undefined,
): SalaryComponentType | null {
  return normalizeEnumValue(value, SALARY_COMPONENT_TYPE_BY_NAME);
}

export function isDeductionComponentType(
  value: number | string | null | undefined,
): boolean {
  if (value == null) return false;
  if (typeof value === "number") {
    return value === SalaryComponentType.Deduction;
  }
  return normalizeSalaryComponentType(value) === SalaryComponentType.Deduction;
}

export function normalizeCalculationType(
  value: CalculationType | string | null | undefined,
): CalculationType | null {
  return normalizeEnumValue(value, CALCULATION_TYPE_BY_NAME);
}
