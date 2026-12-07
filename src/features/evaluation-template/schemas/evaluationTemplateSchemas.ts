import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

const evaluationCriterionSchema = (t: TFunction) =>
  z.object({
    name: z.string().min(1, t("common.required")).max(200, t("common.stringMax", { max: "200" })),
    description: z.string().max(500, t("common.stringMax", { max: "500" })).optional(),
    maxScore: z.number().min(1, t("common.required")).max(1000, t("evaluationTemplate.invalidMaxScore")),
    weight: z.number().min(0.01, t("common.required")).max(100, t("evaluationTemplate.invalidWeight")),
    sortOrder: z.number().min(0, t("common.required")),
  });

export function createEvaluationTemplateSchema(t: TFunction) {
  return z.object({
    name: z.string().min(1, t("common.required")).max(200, t("common.stringMax", { max: "200" })),
    description: z.string().max(500, t("common.stringMax", { max: "500" })).optional(),
    criteria: z.array(evaluationCriterionSchema(t)).min(1, t("evaluationTemplate.atLeastOneCriterion")),
  });
}

export type CreateEvaluationTemplateFormData = z.infer<
  ReturnType<typeof createEvaluationTemplateSchema>
>;

export function updateEvaluationTemplateSchema(t: TFunction) {
  return z.object({
    name: z.string().min(1, t("common.required")).max(200, t("common.stringMax", { max: "200" })).optional(),
    description: z.string().max(500, t("common.stringMax", { max: "500" })).optional(),
    criteria: z
      .array(
        z.object({
          id: z.number().optional(),
          name: z.string().min(1, t("common.required")).max(200, t("common.stringMax", { max: "200" })),
          description: z.string().max(500, t("common.stringMax", { max: "500" })).optional(),
          maxScore: z.number().min(1, t("common.required")).max(1000, t("evaluationTemplate.invalidMaxScore")),
          weight: z.number().min(0.01, t("common.required")).max(100, t("evaluationTemplate.invalidWeight")),
          sortOrder: z.number().min(0, t("common.required")),
        }),
      )
      .min(1, t("evaluationTemplate.atLeastOneCriterion"))
      .optional(),
  });
}

export type UpdateEvaluationTemplateFormData = z.infer<
  ReturnType<typeof updateEvaluationTemplateSchema>
>;
