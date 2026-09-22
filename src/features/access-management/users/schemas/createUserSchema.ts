import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createUserSchema(t: TFunction) {
  return z.object({
    fullName: z
      .string()
      .min(1, t("common.required"))
      .max(200, t("common.stringMax", { max: "200" })),

    email: z
      .string()
      .min(1, t("common.required"))
      .email(t("common.emailInvalid"))
      .max(256, t("common.stringMax", { max: "256" })),

    password: z
      .string()
      .min(1, t("common.required"))
      .min(8, t("common.stringMin", { min: "8" }))
      .max(100, t("common.stringMax", { max: "100" })),
  });
}

export type CreateUserFormData = z.infer<ReturnType<typeof createUserSchema>>;
