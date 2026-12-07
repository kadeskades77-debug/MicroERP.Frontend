import { z } from "zod";

import { PartialAttendanceCalculationType } from "../types/payrollPolicy.types";

type TFunction = (key: string, params?: Record<string, string>) => string;

function positiveNumber(t: TFunction) {
  return z
    .number({ message: t("payrollPolicy.fieldRequired") })
    .gt(0, t("payrollPolicy.greaterThanZero"));
}

function nonNegativeNumber(t: TFunction) {
  return z
    .number({ message: t("payrollPolicy.fieldRequired") })
    .min(0, t("payrollPolicy.nonNegative"));
}

function nonNegativeDecimal(t: TFunction) {
  return z
    .number({ message: t("payrollPolicy.fieldRequired") })
    .min(0, t("payrollPolicy.nonNegative"))
    .refine(
      (value) => Number.isNaN(value) || Number(value.toFixed(2)) === value,
      { message: t("payrollPolicy.maxTwoDecimals") },
    );
}

function calculationType(t: TFunction) {
  return z.union(
    [
      z.literal(PartialAttendanceCalculationType.ByDay),
      z.literal(PartialAttendanceCalculationType.ByPercentage),
    ],
    { message: t("payrollPolicy.invalidCalculationType") },
  );
}

function policyName(t: TFunction) {
  return z
    .string({ message: t("payrollPolicy.fieldRequired") })
    .trim()
    .min(1, t("payrollPolicy.fieldRequired"))
    .max(100, t("payrollPolicy.nameTooLong"));
}

export function createPayrollPolicySchema(t: TFunction) {
  return z.object({
    name: policyName(t),
    workingDays: positiveNumber(t),
    workingMinutesPerDay: positiveNumber(t),
    monthlyFreeMinutes: nonNegativeNumber(t),
    absentDeductionFactor: nonNegativeDecimal(t),
    enablePartialAttendanceDeduction: z.boolean(),
    partialAttendanceCalculationType: calculationType(t),
    partialAttendanceWithPermissionPercentage: nonNegativeDecimal(t),
    partialAttendanceWithoutPermissionPercentage: nonNegativeDecimal(t),
    partialAttendanceWithPermissionDeductionFactor: nonNegativeDecimal(t),
    partialAttendanceWithoutPermissionDeductionFactor: nonNegativeDecimal(t),
    isDefault: z.boolean(),
  });
}

export type CreatePayrollPolicyFormData = z.infer<
  ReturnType<typeof createPayrollPolicySchema>
>;

export function updatePayrollPolicySchema(t: TFunction) {
  const name = policyName(t);
  return z.object({
    name: name.optional(),
    workingDays: positiveNumber(t).optional(),
    workingMinutesPerDay: positiveNumber(t).optional(),
    monthlyFreeMinutes: nonNegativeNumber(t).optional(),
    absentDeductionFactor: nonNegativeDecimal(t).optional(),
    enablePartialAttendanceDeduction: z.boolean().optional(),
    partialAttendanceCalculationType: calculationType(t).optional(),
    partialAttendanceWithPermissionPercentage: nonNegativeDecimal(t).optional(),
    partialAttendanceWithoutPermissionPercentage:
      nonNegativeDecimal(t).optional(),
    partialAttendanceWithPermissionDeductionFactor:
      nonNegativeDecimal(t).optional(),
    partialAttendanceWithoutPermissionDeductionFactor:
      nonNegativeDecimal(t).optional(),
    isDefault: z.boolean().optional(),
    isActive: z.boolean().optional(),
  });
}

export type UpdatePayrollPolicyFormData = z.infer<
  ReturnType<typeof updatePayrollPolicySchema>
>;
