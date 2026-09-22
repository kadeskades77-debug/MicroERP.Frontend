import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createEmployeeLoanSchema(t: TFunction) {
  return z.object({
    employeeId: z.number({ message: t("common.required") }).positive(t("common.required")),
    title: z.string().min(1, t("common.required")).max(200, t("common.stringMax", { max: "200" })),
    totalAmount: z.number({ message: t("common.required") }).positive(t("common.numberPositive")),
    numberOfInstallments: z
      .number({ message: t("common.required") })
      .int(t("common.required"))
      .positive(t("common.numberPositive")),
    monthlyDeduction: z
      .number({ message: t("common.required") })
      .positive(t("common.numberPositive")),
    startDate: z.string().min(1, t("common.required")),
    notes: z.string().optional(),
  });
}

export type CreateEmployeeLoanFormData = z.infer<
  ReturnType<typeof createEmployeeLoanSchema>
>;

export function updateEmployeeLoanSchema(t: TFunction) {
  return z.object({
    title: z.string().min(1, t("common.required")).max(200, t("common.stringMax", { max: "200" })),
    totalAmount: z.number({ message: t("common.required") }).positive(t("common.numberPositive")),
    numberOfInstallments: z
      .number({ message: t("common.required") })
      .int(t("common.required"))
      .positive(t("common.numberPositive")),
    monthlyDeduction: z
      .number({ message: t("common.required") })
      .positive(t("common.numberPositive")),
    startDate: z.string().min(1, t("common.required")),
    notes: z.string().optional(),
  });
}

export type UpdateEmployeeLoanFormData = z.infer<
  ReturnType<typeof updateEmployeeLoanSchema>
>;

export function suspendLoanSchema(t: TFunction) {
  return z.object({
    reason: z.string().min(1, t("common.required")),
  });
}

export type SuspendLoanFormData = z.infer<ReturnType<typeof suspendLoanSchema>>;

export function cancelLoanSchema(t: TFunction) {
  return z.object({
    reason: z.string().min(1, t("common.required")),
  });
}

export type CancelLoanFormData = z.infer<ReturnType<typeof cancelLoanSchema>>;
