import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

function hasMaxTwoDecimals(value: number): boolean {
  return Math.round(value * 100) / 100 === value;
}

function multiplier(t: TFunction) {
  return z
    .number({ message: t("overtimePolicy.fieldRequired") })
    .min(0, t("overtimePolicy.nonNegative"))
    .refine(hasMaxTwoDecimals, {
      message: t("overtimePolicy.maxTwoDecimals"),
    });
}

function nonNegativeNumber(t: TFunction) {
  return z
    .number({ message: t("overtimePolicy.fieldRequired") })
    .min(0, t("overtimePolicy.nonNegative"));
}

function positiveNumber(t: TFunction) {
  return z
    .number({ message: t("overtimePolicy.fieldRequired") })
    .gt(0, t("overtimePolicy.greaterThanZero"));
}

export function createOvertimePolicySchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .min(1, t("overtimePolicy.required"))
      .max(200, t("overtimePolicy.nameTooLong")),
    normalMultiplier: multiplier(t),
    weekendMultiplier: multiplier(t),
    minimumWeekendHolidayWorkMinutes: nonNegativeNumber(t),
    holidayMultiplier: multiplier(t),
    workingHoursPerDay: positiveNumber(t),
    maxHoursPerDay: positiveNumber(t),
    minimumNormalOvertimeMinutes: nonNegativeNumber(t),
    requireApproval: z.boolean(),
    isDefault: z.boolean(),
  });
}

export type CreateOvertimePolicyFormData = z.infer<
  ReturnType<typeof createOvertimePolicySchema>
>;

export function updateOvertimePolicySchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .min(1, t("overtimePolicy.required"))
      .max(200, t("overtimePolicy.nameTooLong"))
      .optional(),
    normalMultiplier: multiplier(t).optional(),
    weekendMultiplier: multiplier(t).optional(),
    minimumWeekendHolidayWorkMinutes: nonNegativeNumber(t).optional(),
    holidayMultiplier: multiplier(t).optional(),
    workingHoursPerDay: positiveNumber(t).optional(),
    maxHoursPerDay: positiveNumber(t).optional(),
    minimumNormalOvertimeMinutes: nonNegativeNumber(t).optional(),
    requireApproval: z.boolean().optional(),
    isDefault: z.boolean().optional(),
    isActive: z.boolean().optional(),
  });
}

export type UpdateOvertimePolicyFormData = z.infer<
  ReturnType<typeof updateOvertimePolicySchema>
>;
