import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createEmployeeSalaryComponentSchema(t: TFunction) {
  return z.object({
    employeeId: z.number({ message: t("common.required") }).positive(t("common.required")),
    salaryComponentId: z.number({ message: t("common.required") }).positive(t("common.required")),
    effectiveFrom: z.string().min(1, t("common.required")),
    effectiveTo: z.string().optional().nullable(),
    amount: z.number({ message: t("common.required") }).min(0, t("common.numberPositive")),
    isActiveComponent: z.boolean(),
  });
}

export type CreateEmployeeSalaryComponentFormData = z.infer<
  ReturnType<typeof createEmployeeSalaryComponentSchema>
>;

export function updateEmployeeSalaryComponentSchema(t: TFunction) {
  return z.object({
    effectiveFrom: z.string().min(1, t("common.required")),
    effectiveTo: z.string().optional().nullable(),
    amount: z.number({ message: t("common.required") }).min(0, t("common.numberPositive")),
    isActiveComponent: z.boolean(),
  });
}

export type UpdateEmployeeSalaryComponentFormData = z.infer<
  ReturnType<typeof updateEmployeeSalaryComponentSchema>
>;
