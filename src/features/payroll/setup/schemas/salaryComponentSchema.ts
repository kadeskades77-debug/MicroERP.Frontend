import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createSalaryComponentSchema(t: TFunction) {
  return z.object({
    nameAr: z.string().min(1, t("common.required")).max(200, t("common.stringMax", { max: "200" })),
    nameEn: z.string().min(1, t("common.required")).max(200, t("common.stringMax", { max: "200" })),
    code: z.string().min(1, t("common.required")).max(50, t("common.stringMax", { max: "50" })),
    type: z.number({ message: t("common.required") }),
    calculationType: z.number({ message: t("common.required") }),
    isTaxable: z.boolean(),
    isAttendanceRelated: z.boolean(),
    isDefault: z.boolean(),
  });
}

export type CreateSalaryComponentFormData = z.infer<
  ReturnType<typeof createSalaryComponentSchema>
>;

export function updateSalaryComponentSchema(t: TFunction) {
  return createSalaryComponentSchema(t);
}

export type UpdateSalaryComponentFormData = z.infer<
  ReturnType<typeof updateSalaryComponentSchema>
>;
