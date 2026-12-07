import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createEmployeeSchema(t: TFunction) {
  return z.object({
    fullName: z
      .string()
      .min(1, t("common.required"))
      .max(200, t("common.stringMax", { max: "200" })),

    email: z
      .string()
      .email(t("common.emailInvalid"))
      .max(256, t("common.stringMax", { max: "256" }))
      .optional()
      .or(z.literal("")),

    phone: z
      .string()
      .min(1, t("common.required"))
      .max(20, t("common.stringMax", { max: "20" })),

    salary: z
      .number({ message: t("common.required") })
      .positive(t("common.numberPositive")),

    departmentId: z
      .number({ message: t("common.required") })
      .positive(t("common.required")),
  });
}

export type CreateEmployeeFormData = z.infer<
  ReturnType<typeof createEmployeeSchema>
>;
