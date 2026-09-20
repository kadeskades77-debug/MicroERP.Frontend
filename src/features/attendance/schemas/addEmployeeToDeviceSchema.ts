import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function addEmployeeToDeviceSchema(t: TFunction) {
  return z.object({
    employeeId: z
      .number()
      .min(1, t("common.required")),
    attendanceDeviceId: z
      .number()
      .min(1, t("common.required")),
    deviceEmployeeId: z
      .string()
      .min(1, t("common.required"))
      .max(50, t("common.stringMax", { max: "50" })),
  });
}

export type AddEmployeeToDeviceFormData = z.infer<
  ReturnType<typeof addEmployeeToDeviceSchema>
>;
