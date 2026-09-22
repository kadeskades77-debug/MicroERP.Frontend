import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function updatePermissionSchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .min(1, t("common.required"))
      .max(200, t("common.stringMax", { max: "200" })),
    description: z
      .string()
      .max(500, t("common.stringMax", { max: "500" })),
  });
}

export type UpdatePermissionFormData = z.infer<
  ReturnType<typeof updatePermissionSchema>
>;
