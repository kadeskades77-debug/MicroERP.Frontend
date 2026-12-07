import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export interface OriginalEmployeeSalaryComponentValues {
  amount: number;
  effectiveFrom: string;
  effectiveTo: string | null;
}

/**
 * In edit mode the row's own stored values may be passed as `original`.
 * Values left untouched are accepted as-is so a pure reactivation of a
 * legacy row (e.g. amount 0 or an inverted date range created before
 * validation existed) is never blocked; any edited value must satisfy
 * the strict rules. Create mode passes no `original` and is always
 * strict.
 */
export function createEmployeeSalaryComponentSchema(
  t: TFunction,
  original?: OriginalEmployeeSalaryComponentValues | null,
) {
  return z
    .object({
      employeeId: z.number({ message: t("common.required") }).positive(t("common.required")),
      salaryComponentId: z.number({ message: t("common.required") }).positive(t("common.required")),
      effectiveFrom: z.string().min(1, t("common.required")),
      effectiveTo: z.string().optional().nullable(),
      amount: z
        .number({ message: t("common.required") })
        .refine(
          (value) => value > 0 || (original != null && value === original.amount),
          { message: t("common.numberPositive") },
        ),
      isActiveComponent: z.boolean(),
    })
    .refine(
      (data) =>
        !data.effectiveTo ||
        data.effectiveTo >= data.effectiveFrom ||
        (original != null &&
          data.effectiveFrom === original.effectiveFrom &&
          data.effectiveTo === original.effectiveTo),
      {
        message: t("employeeSalaryComponent.dateRangeError"),
        path: ["effectiveTo"],
      },
    );
}

export type CreateEmployeeSalaryComponentFormData = z.infer<
  ReturnType<typeof createEmployeeSalaryComponentSchema>
>;
