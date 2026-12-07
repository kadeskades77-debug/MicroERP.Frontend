import { z } from "zod";

import {
  AdjustmentType,
  PayrollAdjustmentTargetingMode,
} from "../types/payrollAdjustment.types";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createPayrollAdjustmentSchema(t: TFunction) {
  return z.object({
    employeeId: z.number({ message: t("common.required") }).positive(t("common.required")),
    payrollPeriodId: z.number({ message: t("common.required") }).positive(t("common.required")),
    // Create only: backend Create DTO accepts `int? SalaryComponentId`, so an
    // unselected component submits `null`. Batch keeps its own required rule below.
    salaryComponentId: z
      .number({ message: t("common.required") })
      .positive(t("common.required"))
      .nullable(),
    type: z.nativeEnum(AdjustmentType, { message: t("common.required") }),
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
  return z
    .object({
      targetingMode: z.nativeEnum(PayrollAdjustmentTargetingMode, {
        message: t("common.required"),
      }),
      employeeIds: z.array(
        z
          .number({ message: t("common.required") })
          .positive(t("common.required")),
      ),
      payrollPeriodId: z.number({ message: t("common.required") }).positive(t("common.required")),
      // Backend batch DTO accepts `int? SalaryComponentId`; null stays null.
      salaryComponentId: z
        .number({ message: t("common.required") })
        .positive(t("common.required"))
        .nullable(),
      type: z.nativeEnum(AdjustmentType, { message: t("common.required") }),
      title: z.string().min(1, t("common.required")).max(200, t("common.stringMax", { max: "200" })),
      notes: z.string().optional(),
      amount: z.number({ message: t("common.required") }).positive(t("common.numberPositive")),
    })
    .superRefine((data, ctx) => {
      if (
        data.targetingMode ===
          PayrollAdjustmentTargetingMode.SelectedEmployees &&
        data.employeeIds.length === 0
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["employeeIds"],
          message: t("adjustment.batchNoEmployeesSelected"),
        });
      }
    });
}

export type CreateBatchAdjustmentFormData = z.infer<
  ReturnType<typeof createBatchAdjustmentSchema>
>;
