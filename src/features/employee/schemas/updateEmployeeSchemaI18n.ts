import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function updateEmployeeSchema(t: TFunction) {
  return z.object({
    fullName: z
      .string()
      .max(200, t("common.stringMax", { max: "200" }))
      .optional(),

    email: z
      .string()
      .email(t("common.emailInvalid"))
      .max(256, t("common.stringMax", { max: "256" }))
      .optional()
      .or(z.literal("")),

    phone: z
      .string()
      .max(20, t("common.stringMax", { max: "20" }))
      .optional(),
  });
}

export type UpdateEmployeeFormData = z.infer<
  ReturnType<typeof updateEmployeeSchema>
>;
