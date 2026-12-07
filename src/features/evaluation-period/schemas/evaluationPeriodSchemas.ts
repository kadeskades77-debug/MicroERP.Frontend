import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createEvaluationPeriodSchema(t: TFunction) {
  return z.object({
    name: z.string().min(1, t("common.required")).max(200, t("common.stringMax", { max: "200" })),
    year: z.number().min(2000, t("evaluationPeriod.invalidYear")).max(2100, t("evaluationPeriod.invalidYear")),
    month: z.number().min(1, t("common.required")).max(12, t("evaluationPeriod.invalidMonth")),
  });
}

export type CreateEvaluationPeriodFormData = z.infer<
  ReturnType<typeof createEvaluationPeriodSchema>
>;

export function updateEvaluationPeriodSchema(t: TFunction) {
  return z.object({
    name: z.string().min(1, t("common.required")).max(200, t("common.stringMax", { max: "200" })).optional(),
    year: z.number().min(2000, t("evaluationPeriod.invalidYear")).max(2100, t("evaluationPeriod.invalidYear")).optional(),
    month: z.number().min(1, t("common.required")).max(12, t("evaluationPeriod.invalidMonth")).optional(),
  });
}

export type UpdateEvaluationPeriodFormData = z.infer<
  ReturnType<typeof updateEvaluationPeriodSchema>
>;
