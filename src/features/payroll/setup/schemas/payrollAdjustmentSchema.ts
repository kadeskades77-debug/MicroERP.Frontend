import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createPayrollAdjustmentSchema(t: TFunction) {
  return z.object({
    employeeId: z.number({ message: t("common.required") }).positive(t("common.required")),
    payrollPeriodId: z.number({ message: t("common.required") }).positive(t("common.required")),
    salaryComponentId: z.number({ message: t("common.required") }).positive(t("common.required")),
    type: z.number({ message: t("common.required") }),
    title: z.string().min(1, t("common.required")).max(200, t("common.stringMax", { max: "200" })),
    notes: z.string().optional(),
    amount: z.number({ message: t("common.required") }).positive(t("common.numberPositive")),
  });
}

export type CreatePayrollAdjustmentFormData = z.infer<
  ReturnType<typeof createPayrollAdjustmentSchema>
>;

export function updatePayrollAdjustmentSchema(t: TFunction) {
  return z.object({
    title: z.string().min(1, t("common.required")).max(200, t("common.stringMax", { max: "200" })),
    notes: z.string().optional(),
    amount: z.number({ message: t("common.required") }).positive(t("common.numberPositive")),
  });
}

export type UpdatePayrollAdjustmentFormData = z.infer<
  ReturnType<typeof updatePayrollAdjustmentSchema>
>;

export function createBatchAdjustmentSchema(t: TFunction) {
  return z.object({
    payrollPeriodId: z.number({ message: t("common.required") }).positive(t("common.required")),
    salaryComponentId: z.number({ message: t("common.required") }).positive(t("common.required")),
    type: z.number({ message: t("common.required") }),
    title: z.string().min(1, t("common.required")).max(200, t("common.stringMax", { max: "200" })),
    notes: z.string().optional(),
    amount: z.number({ message: t("common.required") }).positive(t("common.numberPositive")),
  });
}

export type CreateBatchAdjustmentFormData = z.infer<
  ReturnType<typeof createBatchAdjustmentSchema>
>;
