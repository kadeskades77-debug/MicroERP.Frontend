import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createLeavePolicySchema(t: TFunction) {
  return z.object({
    leaveType: z
      .number()
      .min(1, t("common.required")),
    daysPerMonth: z
      .number()
      .min(0, t("leavePolicy.valueMustBeNonNegative")),
    maxDaysPerYear: z
      .number()
      .min(0, t("leavePolicy.valueMustBeNonNegative")),
    allowNegativeBalance: z.boolean(),
    maxNegativeDays: z
      .number()
      .min(0, t("leavePolicy.valueMustBeNonNegative")),
    requiresBalance: z.boolean(),
  });
}

export type CreateLeavePolicyFormData = z.infer<
  ReturnType<typeof createLeavePolicySchema>
>;

export function updateLeavePolicySchema(t: TFunction) {
  return z.object({
    leaveType: z
      .number()
      .min(1, t("common.required"))
      .optional(),
    daysPerMonth: z.number().min(0).optional(),
    maxDaysPerYear: z.number().min(0).optional(),
    allowNegativeBalance: z.boolean().optional(),
    maxNegativeDays: z.number().min(0).optional(),
    requiresBalance: z.boolean().optional(),
    isActive: z.boolean().optional(),
  });
}

export type UpdateLeavePolicyFormData = z.infer<
  ReturnType<typeof updateLeavePolicySchema>
>;
