import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function updateDepartmentSchema(t: TFunction) {
  return z.object({
    nameAr: z
      .string()
      .max(200, t("common.stringMax", { max: "200" }))
      .optional()
      .or(z.literal("")),
    nameEn: z
      .string()
      .max(200, t("common.stringMax", { max: "200" }))
      .optional()
      .or(z.literal("")),
  });
}

export type UpdateDepartmentFormData = z.infer<
  ReturnType<typeof updateDepartmentSchema>
>;
