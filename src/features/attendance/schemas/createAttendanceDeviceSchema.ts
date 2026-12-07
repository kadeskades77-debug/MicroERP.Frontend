import { z } from "zod";

import { ConnectionType } from "../types/attendance.types";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createAttendanceDeviceSchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .min(1, t("common.required"))
      .max(100, t("common.stringMax", { max: "100" })),
    deviceCode: z
      .string()
      .min(1, t("common.required"))
      .max(50, t("common.stringMax", { max: "50" })),
    ipAddress: z
      .string()
      .max(50, t("common.stringMax", { max: "50" }))
      .optional()
      .or(z.literal("")),
    location: z
      .string()
      .max(200, t("common.stringMax", { max: "200" }))
      .optional()
      .or(z.literal("")),
    connectionType: z.nativeEnum(ConnectionType, {
      message: t("common.required"),
    }),
  });
}

export type CreateAttendanceDeviceFormData = z.infer<
  ReturnType<typeof createAttendanceDeviceSchema>
>;
