import type { PayrollPeriodStatus, PayrollStatus } from "../types/payroll.types";

export function formatCurrency(amount: number, decimals = 2): string {
  return amount.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export const PAYROLL_STATUS_KEYS: Record<PayrollStatus, string> = {
  1: "payroll.statusDraft",
  2: "payroll.statusCalculated",
  3: "payroll.statusApproved",
  4: "payroll.statusPaid",
} as const;

export function getPayrollStatusVariant(
  status: PayrollStatus,
): "default" | "info" | "warning" | "success" | "active" | "danger" {
  if (status === 2) return "info";
  if (status === 3) return "warning";
  if (status === 4) return "success";
  return "default";
}

export const PERIOD_STATUS_KEYS: Record<PayrollPeriodStatus, string> = {
  1: "payroll.periodOpen",
  2: "payroll.periodClosed",
} as const;

export function getPeriodStatusVariant(
  status: PayrollPeriodStatus,
): "active" | "default" {
  if (status === 1) return "active";
  return "default";
}

export const MONTH_NAMES = [
  "payroll.monthJanuary",
  "payroll.monthFebruary",
  "payroll.monthMarch",
  "payroll.monthApril",
  "payroll.monthMay",
  "payroll.monthJune",
  "payroll.monthJuly",
  "payroll.monthAugust",
  "payroll.monthSeptember",
  "payroll.monthOctober",
  "payroll.monthNovember",
  "payroll.monthDecember",
] as const;
