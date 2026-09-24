import { z } from "zod";

import { InterviewRecommendation } from "../types/recruitment.enums";

type TFunction = (
  key: string,
  params?: Record<string, string>,
) => string;

function requiredRating(requiredMessage: string) {
  return z
    .number({ message: requiredMessage })
    .min(1, requiredMessage)
    .max(5, requiredMessage);
}

function optionalRating(t: TFunction) {
  return z
    .number()
    .min(1, t("recruitment.evaluations.validation.ratingRange"))
    .max(5, t("recruitment.evaluations.validation.ratingRange"))
    .nullable()
    .optional();
}

export function createEvaluationSchema(t: TFunction) {
  return z.object({
    overallRating: requiredRating(
      t("recruitment.evaluations.validation.overallRatingRequired"),
    ),

    recommendation: z
      .number({
        message: t(
          "recruitment.evaluations.validation.recommendationRequired",
        ),
      })
      .refine(
        (value) =>
          Object.values(InterviewRecommendation).includes(
            value as InterviewRecommendation,
          ),
        t(
          "recruitment.evaluations.validation.recommendationRequired",
        ),
      ),

    technicalSkillsRating: optionalRating(t),
    communicationRating: optionalRating(t),
    cultureFitRating: optionalRating(t),

    strengths: z
      .string()
      .max(2000, t("common.stringMax", { max: "2000" }))
      .nullable()
      .optional(),

    weaknesses: z
      .string()
      .max(2000, t("common.stringMax", { max: "2000" }))
      .nullable()
      .optional(),

    comments: z
      .string()
      .max(2000, t("common.stringMax", { max: "2000" }))
      .nullable()
      .optional(),
  });
}

export type EvaluationFormData = z.infer<
  ReturnType<typeof createEvaluationSchema>
>;

export const evaluationFormToCreatePayload = (
  data: EvaluationFormData,
  interviewId: number,
) => ({
  interviewId,
  overallRating: data.overallRating,
  recommendation: data.recommendation as InterviewRecommendation,
  technicalSkillsRating: data.technicalSkillsRating ?? null,
  communicationRating: data.communicationRating ?? null,
  cultureFitRating: data.cultureFitRating ?? null,
  strengths: data.strengths?.trim() || null,
  weaknesses: data.weaknesses?.trim() || null,
  comments: data.comments?.trim() || null,
});

export const evaluationFormToUpdatePayload = (
  data: EvaluationFormData,
) => ({
  overallRating: data.overallRating,
  recommendation: data.recommendation as InterviewRecommendation,
  technicalSkillsRating: data.technicalSkillsRating ?? null,
  communicationRating: data.communicationRating ?? null,
  cultureFitRating: data.cultureFitRating ?? null,
  strengths: data.strengths?.trim() || null,
  weaknesses: data.weaknesses?.trim() || null,
  comments: data.comments?.trim() || null,
});
