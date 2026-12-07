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

export interface BulkCreateManualCriterionInput {
  id: number;
  name: string;
  maxScore: number;
}

export function bulkCreateEmployeeEvaluationSchema(
  t: TFunction,
  manualCriteria: BulkCreateManualCriterionInput[],
  selectedEmployeeIds: number[],
) {
  return z
    .object({
      periodId: z.number().min(1, t("common.required")),
      templateId: z.number().min(1, t("common.required")),
      scores: z.record(
        z.string(),
        z.record(z.string(), z.string()),
      ),
    })
    .superRefine((data, ctx) => {
      if (selectedEmployeeIds.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["scores"],
          message: t("evaluation.atLeastOneEmployee"),
        });
        return;
      }

      for (const employeeId of selectedEmployeeIds) {
        const employeeScores = data.scores[String(employeeId)] ?? {};

        for (const criterion of manualCriteria) {
          const raw = employeeScores[String(criterion.id)];
          const path = [
            "scores",
            String(employeeId),
            String(criterion.id),
          ];

          if (raw === undefined || raw.trim() === "") {
            ctx.addIssue({
              code: "custom",
              path,
              message: t("evaluation.scoreRequired"),
            });
            continue;
          }

          const value = Number(raw);

          if (!Number.isFinite(value)) {
            ctx.addIssue({
              code: "custom",
              path,
              message: t("evaluation.scoreRequired"),
            });
          } else if (value < 0) {
            ctx.addIssue({
              code: "custom",
              path,
              message: t("evaluation.scoreCannotBeNegative"),
            });
          } else if (value > criterion.maxScore) {
            ctx.addIssue({
              code: "custom",
              path,
              message: t("evaluation.maxScoreExceededWithMax", {
                max: String(criterion.maxScore),
              }),
            });
          }
        }
      }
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
