import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

const evaluationItemSchema = (t: TFunction) =>
  z.object({
    criterionId: z.number().min(1, t("common.required")),
    score: z
      .number()
      .min(0, t("common.required"))
      .max(100, t("evaluation.maxScoreExceeded")),
    notes: z.string().max(500, t("common.stringMax", { max: "500" })).optional(),
  });

export function createEmployeeEvaluationSchema(t: TFunction) {
  return z.object({
    employeeId: z.number().min(1, t("common.required")),
    periodId: z.number().min(1, t("common.required")),
    templateId: z.number().min(1, t("common.required")),
    items: z.array(evaluationItemSchema(t)).min(1, t("evaluation.atLeastOneCriterion")),
  });
}

export type CreateEmployeeEvaluationFormData = z.infer<
  ReturnType<typeof createEmployeeEvaluationSchema>
>;

export function updateEmployeeEvaluationSchema(t: TFunction) {
  return z.object({
    items: z.array(evaluationItemSchema(t)).min(1, t("evaluation.atLeastOneCriterion")),
  });
}

export type UpdateEmployeeEvaluationFormData = z.infer<
  ReturnType<typeof updateEmployeeEvaluationSchema>
>;

export function rejectEmployeeEvaluationSchema(t: TFunction) {
  return z.object({
    reason: z
      .string()
      .min(1, t("evaluation.rejectionReasonRequired"))
      .max(500, t("common.stringMax", { max: "500" })),
  });
}

export type RejectEmployeeEvaluationFormData = z.infer<
  ReturnType<typeof rejectEmployeeEvaluationSchema>
>;

export function bulkCreateEmployeeEvaluationSchema(t: TFunction) {
  return z.object({
    periodId: z.number().min(1, t("common.required")),
    templateId: z.number().min(1, t("common.required")),
    employeeIds: z.array(z.number().min(1)).min(1, t("evaluation.atLeastOneEmployee")),
  });
}

export type BulkCreateEmployeeEvaluationFormData = z.infer<
  ReturnType<typeof bulkCreateEmployeeEvaluationSchema>
>;

export function createSelfEvaluationSchema(t: TFunction) {
  return z.object({
    periodId: z.number().min(1, t("common.required")),
    templateId: z.number().min(1, t("common.required")),
    items: z.array(evaluationItemSchema(t)).min(1, t("evaluation.atLeastOneCriterion")),
  });
}

export type CreateSelfEvaluationFormData = z.infer<
  ReturnType<typeof createSelfEvaluationSchema>
>;
