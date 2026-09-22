import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createPayrollPeriodSchema(t: TFunction) {
  return z.object({
    year: z
      .number({ message: t("common.required") })
      .min(2000, t("payroll.yearMin"))
      .max(2100, t("payroll.yearMax")),
    month: z
      .number({ message: t("common.required") })
      .min(1, t("common.required"))
      .max(12, t("common.required")),
    startDate: z.string().min(1, t("common.required")),
    endDate: z.string().min(1, t("common.required")),
  });
}

export type CreatePayrollPeriodFormData = z.infer<
  ReturnType<typeof createPayrollPeriodSchema>
>;

export function updatePayrollPeriodSchema(t: TFunction) {
  return z.object({
    startDate: z.string().min(1, t("common.required")),
    endDate: z.string().min(1, t("common.required")),
  });
}

export type UpdatePayrollPeriodFormData = z.infer<
  ReturnType<typeof updatePayrollPeriodSchema>
>;
