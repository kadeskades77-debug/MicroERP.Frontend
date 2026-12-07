import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

// Create Loan: six visible fields (Employee, Title, Loan Amount,
// Start Date, Monthly Deduction, Notes).
// - Title may be cleared; the backend defaults an empty Title to
//   "Employee Loan", so the frontend must not block on it.
// - numberOfInstallments is intentionally absent; the backend derives it.
// - Monthly Deduction maps to the backend `installmentAmount` property.
export function createEmployeeLoanSchema(t: TFunction) {
  return z
    .object({
      employeeId: z.number({ message: t("common.required") }).positive(t("common.required")),
      title: z.string().max(200, t("common.stringMax", { max: "200" })),
      totalAmount: z.number({ message: t("common.required") }).positive(t("common.numberPositive")),
      monthlyDeduction: z
        .number({ message: t("common.required") })
        .positive(t("common.numberPositive")),
      startDate: z.string().min(1, t("common.required")),
      notes: z.string().max(1000, t("common.stringMax", { max: "1000" })).optional(),
    })
    .superRefine((data, ctx) => {
      if (data.monthlyDeduction > data.totalAmount) {
        ctx.addIssue({
          code: "custom",
          path: ["monthlyDeduction"],
          message: t("loan.deductionExceedsTotal"),
        });
      }
    });
}

export type CreateEmployeeLoanFormData = z.infer<
  ReturnType<typeof createEmployeeLoanSchema>
>;

export function updateEmployeeLoanSchema(t: TFunction) {
  return z.object({
    title: z
      .string()
      .max(200, t("common.stringMax", { max: "200" }))
      .optional(),
    notes: z
      .string()
      .max(1000, t("common.stringMax", { max: "1000" }))
      .optional(),
  });
}

export type UpdateEmployeeLoanFormData = z.infer<
  ReturnType<typeof updateEmployeeLoanSchema>
>;

export function suspendLoanSchema(t: TFunction) {
  return z.object({
    reason: z.string().min(1, t("common.required")).max(1000, t("common.stringMax", { max: "1000" })),
  });
}

export type SuspendLoanFormData = z.infer<ReturnType<typeof suspendLoanSchema>>;

export function cancelLoanSchema(t: TFunction) {
  return z.object({
    reason: z.string().max(1000, t("common.stringMax", { max: "1000" })).optional(),
  });
}

export type CancelLoanFormData = z.infer<ReturnType<typeof cancelLoanSchema>>;

// G6 Early Repayment: single Amount field. Mirrors the backend
// CreateEarlyRepaymentDto rules (0 < amount, whole number only).
export function earlyRepaymentSchema(t: TFunction) {
  return z.object({
    amount: z
      .number({ message: t("common.required") })
      .positive(t("common.numberPositive"))
      .refine((value) => Number.isInteger(value), t("loan.earlyAmountWhole")),
  });
}

export type EarlyRepaymentFormData = z.infer<
  ReturnType<typeof earlyRepaymentSchema>
>;
