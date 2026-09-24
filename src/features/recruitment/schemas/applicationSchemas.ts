import { z } from "zod";

type TFunction = (
  key: string,
  params?: Record<string, string>,
) => string;

export function createApplicationSchema(t: TFunction) {
  return z.object({
    jobVacancyId: z
      .number({ message: t("recruitment.applications.validation.vacancyRequired") })
      .positive(t("recruitment.applications.validation.vacancyRequired")),

    candidateId: z
      .number({ message: t("recruitment.applications.validation.candidateRequired") })
      .positive(t("recruitment.applications.validation.candidateRequired")),

    coverLetter: z
      .string()
      .max(5000, t("common.stringMax", { max: "5000" }))
      .nullable()
      .optional(),
  });
}

export type CreateApplicationFormData = z.infer<
  ReturnType<typeof createApplicationSchema>
>;

export const applicationFormToPayload = (
  data: CreateApplicationFormData,
) => ({
  jobVacancyId: data.jobVacancyId,
  candidateId: data.candidateId,
  coverLetter: data.coverLetter?.trim() || null,
});
