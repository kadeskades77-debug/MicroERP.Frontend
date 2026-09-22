import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function updatePermissionGroupSchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .min(1, t("common.required"))
      .max(100, t("common.stringMax", { max: "100" })),
    key: z
      .string()
      .min(1, t("common.required"))
      .max(100, t("common.stringMax", { max: "100" })),
    description: z
      .string()
      .min(0, t("common.required"))
      .max(500, t("common.stringMax", { max: "500" })),
  });
}

export type UpdatePermissionGroupFormData = z.infer<
  ReturnType<typeof updatePermissionGroupSchema>
>;
