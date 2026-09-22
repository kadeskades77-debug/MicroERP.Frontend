import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function updateUserSchema(t: TFunction) {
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
  });
}

export type UpdateUserFormData = z.infer<ReturnType<typeof updateUserSchema>>;
