import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createDepartmentSchema(t: TFunction) {
  return z.object({
    nameAr: z
      .string()
      .min(1, t("common.required"))
      .max(200, t("common.stringMax", { max: "200" })),
    nameEn: z
      .string()
      .min(1, t("common.required"))
      .max(200, t("common.stringMax", { max: "200" })),
  });
}

export type CreateDepartmentFormData = z.infer<
  ReturnType<typeof createDepartmentSchema>
>;
