import { z } from "zod";

import { OvertimeType } from "../types/attendance.types";

type TFunction = (key: string, params?: Record<string, string>) => string;

const DATE_TIME_LOCAL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

const OVERTIME_TYPES = [
  OvertimeType.Normal,
  OvertimeType.Weekend,
  OvertimeType.Holiday,
] as const;

function dateTimeField(t: TFunction) {
  return z
    .string()
    .min(1, t("common.required"))
    .regex(DATE_TIME_LOCAL, t("common.required"));
}

function reasonField(t: TFunction) {
  return z
    .string()
    .max(1000, t("common.stringMax", { max: "1000" }))
    .optional()
    .or(z.literal(""));
}

export function createOvertimeSchema(t: TFunction) {
  return z
    .object({
      employeeId: z
        .number({ message: t("common.required") })
        .int(t("common.required"))
        .min(1, t("common.required")),
      startDateTime: dateTimeField(t),
      endDateTime: dateTimeField(t),
      type: z.enum(OVERTIME_TYPES, { message: t("common.required") }),
      reason: reasonField(t),
    })
    .refine((value) => value.endDateTime > value.startDateTime, {
      path: ["endDateTime"],
      message: t("attendance.overtime.endAfterStart"),
    });
}

export type CreateOvertimeFormData = z.infer<
  ReturnType<typeof createOvertimeSchema>
>;

export function updateOvertimeSchema(t: TFunction) {
  return z
    .object({
      startDateTime: dateTimeField(t),
      endDateTime: dateTimeField(t),
      type: z.enum(OVERTIME_TYPES, { message: t("common.required") }),
      reason: reasonField(t),
      hourlyRate: z
        .number({ message: t("common.numberPositive") })
        .min(0.0001, t("common.numberPositive"))
        .max(1000000, t("attendance.overtime.maxValue", { max: "1000000" })),
      multiplier: z
        .number({ message: t("common.numberPositive") })
        .min(0.0001, t("common.numberPositive"))
        .max(10, t("attendance.overtime.maxValue", { max: "10" })),
      amount: z
        .number({ message: t("attendance.overtime.minZero") })
        .min(0, t("attendance.overtime.minZero"))
        .max(100000000, t("attendance.overtime.maxValue", { max: "100000000" })),
    })
    .refine((value) => value.endDateTime > value.startDateTime, {
      path: ["endDateTime"],
      message: t("attendance.overtime.endAfterStart"),
    });
}

export type UpdateOvertimeFormData = z.infer<
  ReturnType<typeof updateOvertimeSchema>
>;
