import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createAttendancePolicySchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .min(1, t("common.required"))
      .max(100, t("common.stringMax", { max: "100" })),
    workStartHour: z.string().min(1, t("common.required")),
    workEndHour: z.string().min(1, t("common.required")),
    gracePeriodMinutes: z
      .number()
      .min(0, t("attendance.policy.valueMustBeNonNegative")),
    maxLateMinutes: z
      .number()
      .min(0, t("attendance.policy.valueMustBeNonNegative")),
    deductPerLateMinute: z
      .number()
      .min(0, t("attendance.policy.valueMustBeNonNegative")),
    maxEarlyLeaveMinutes: z
      .number()
      .min(0, t("attendance.policy.valueMustBeNonNegative")),
    deductPerEarlyLeaveMinute: z
      .number()
      .min(0, t("attendance.policy.valueMustBeNonNegative")),
    maxAbsentDays: z
      .number()
      .min(0, t("attendance.policy.valueMustBeNonNegative")),
    absentPenaltyPoints: z
      .number()
      .min(0, t("attendance.policy.valueMustBeNonNegative")),
    overtimeRate: z
      .number()
      .min(0, t("attendance.policy.valueMustBeNonNegative")),
    weekendOvertimeRate: z
      .number()
      .min(0, t("attendance.policy.valueMustBeNonNegative")),
    holidayOvertimeRate: z
      .number()
      .min(0, t("attendance.policy.valueMustBeNonNegative")),
  });
}

export type CreateAttendancePolicyFormData = z.infer<
  ReturnType<typeof createAttendancePolicySchema>
>;

export function updateAttendancePolicySchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .min(1, t("common.required"))
      .max(100, t("common.stringMax", { max: "100" }))
      .optional(),
    workStartHour: z.string().optional(),
    workEndHour: z.string().optional(),
    gracePeriodMinutes: z.number().min(0).optional(),
    maxLateMinutes: z.number().min(0).optional(),
    deductPerLateMinute: z.number().min(0).optional(),
    maxEarlyLeaveMinutes: z.number().min(0).optional(),
    deductPerEarlyLeaveMinute: z.number().min(0).optional(),
    maxAbsentDays: z.number().min(0).optional(),
    absentPenaltyPoints: z.number().min(0).optional(),
    overtimeRate: z.number().min(0).optional(),
    weekendOvertimeRate: z.number().min(0).optional(),
    holidayOvertimeRate: z.number().min(0).optional(),
    isActive: z.boolean().optional(),
  });
}

export type UpdateAttendancePolicyFormData = z.infer<
  ReturnType<typeof updateAttendancePolicySchema>
>;
