import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function changePasswordSchema(t: TFunction) {
  return z
    .object({
      currentPassword: z.string().min(1, t("common.required")),
      newPassword: z
        .string()
        .min(1, t("common.required"))
        .min(8, t("common.stringMin", { min: "8" }))
        .max(100, t("common.stringMax", { max: "100" })),
      confirmPassword: z.string().min(1, t("common.required")),
    })
    .superRefine((data, ctx) => {
      if (
        data.confirmPassword.length > 0 &&
        data.newPassword !== data.confirmPassword
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["confirmPassword"],
          message: t("myProfile.passwordMismatch"),
        });
      }
    });
}

export type ChangePasswordFormData = z.infer<
  ReturnType<typeof changePasswordSchema>
>;
