import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function changeUserNameSchema(t: TFunction) {
  return z.object({
    userName: z
      .string()
      .min(1, t("common.required"))
      .max(256, t("common.stringMax", { max: "256" })),
  });
}

export type ChangeUserNameFormData = z.infer<
  ReturnType<typeof changeUserNameSchema>
>;
