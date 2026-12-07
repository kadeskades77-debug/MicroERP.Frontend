import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function editDeviceEmployeeIdSchema(t: TFunction) {
  return z.object({
    deviceEmployeeId: z
      .string()
      .min(1, t("common.required"))
      .max(50, t("common.stringMax", { max: "50" })),
  });
}

export type EditDeviceEmployeeIdFormData = z.infer<
  ReturnType<typeof editDeviceEmployeeIdSchema>
>;
