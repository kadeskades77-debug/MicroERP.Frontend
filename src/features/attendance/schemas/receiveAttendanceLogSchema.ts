import { z } from "zod";

import { AttendanceLogType } from "../types/attendance.types";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function receiveAttendanceLogSchema(t: TFunction) {
  return z.object({
    attendanceDeviceId: z
      .number()
      .min(1, t("common.required")),
    deviceEmployeeId: z
      .string()
      .min(1, t("common.required"))
      .max(50, t("common.stringMax", { max: "50" })),
    logTime: z
      .string()
      .min(1, t("common.required"))
      .refine(
        (value) => !Number.isNaN(new Date(value).getTime()),
        t("attendance.receiveLogs.logTimeInvalid"),
      ),
    type: z.nativeEnum(AttendanceLogType, {
      message: t("common.required"),
    }),
    transactionId: z
      .string()
      .max(100, t("common.stringMax", { max: "100" }))
      .optional()
      .or(z.literal("")),
    rawData: z
      .string()
      .max(1000, t("common.stringMax", { max: "1000" }))
      .optional()
      .or(z.literal("")),
  });
}

export type ReceiveAttendanceLogFormData = z.infer<
  ReturnType<typeof receiveAttendanceLogSchema>
>;
