import { z } from "zod";

import { CandidateSource } from "../types/recruitment.enums";

type TFunction = (
  key: string,
  params?: Record<string, string>,
) => string;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function addEmailOrPhoneRule(
  data: { email?: string | null; phone?: string | null },
  ctx: z.RefinementCtx,
  t: TFunction,
) {
  const hasEmail = !!data.email && data.email.trim().length > 0;
  const hasPhone = !!data.phone && data.phone.trim().length > 0;
  if (!hasEmail && !hasPhone) {
    ctx.addIssue({
      code: "custom",
      path: ["phone"],
      message: t("recruitment.candidates.validation.emailOrPhone"),
    });
  }
}

export function createCandidateSchema(t: TFunction) {
  return z
    .object({
      fullName: z
        .string()
        .trim()
        .min(1, t("common.required"))
        .max(200, t("common.stringMax", { max: "200" })),

      email: z
        .string()
        .trim()
        .max(200, t("common.stringMax", { max: "200" }))
        .refine(
          (value) =>
            value.length === 0 || EMAIL_PATTERN.test(value),
          t("recruitment.candidates.validation.emailInvalid"),
        )
        .nullable()
        .optional(),

      phone: z
        .string()
        .trim()
        .max(20, t("common.stringMax", { max: "20" }))
        .nullable()
        .optional(),

      source: z
        .number({ message: t("common.required") })
        .refine(
          (value) =>
            Object.values(CandidateSource).includes(
              value as CandidateSource,
            ),
          t("recruitment.candidates.validation.sourceRequired"),
        ),

      currentTitle: z
        .string()
        .max(200, t("common.stringMax", { max: "200" }))
        .nullable()
        .optional(),

      yearsOfExperience: z
        .number({ message: t("common.required") })
        .int(t("recruitment.candidates.validation.experienceInteger"))
        .min(0, t("recruitment.candidates.validation.experienceMin"))
        .max(100, t("recruitment.candidates.validation.experienceMax")),

      expectedSalary: z
        .number()
        .min(0, t("recruitment.candidates.validation.salaryNotNegative"))
        .nullable()
        .optional(),

      linkedinUrl: z
        .string()
        .trim()
        .max(500, t("common.stringMax", { max: "500" }))
        .refine(
          (value) =>
            value.length === 0 ||
            /^https?:\/\/\S+$/i.test(value),
          t("recruitment.candidates.validation.urlInvalid"),
        )
        .nullable()
        .optional(),

      portfolioUrl: z
        .string()
        .trim()
        .max(500, t("common.stringMax", { max: "500" }))
        .refine(
          (value) =>
            value.length === 0 ||
            /^https?:\/\/\S+$/i.test(value),
          t("recruitment.candidates.validation.urlInvalid"),
        )
        .nullable()
        .optional(),

      notes: z
        .string()
        .max(2000, t("common.stringMax", { max: "2000" }))
        .nullable()
        .optional(),
    })
    .superRefine((data, ctx) => addEmailOrPhoneRule(data, ctx, t));
}

export function updateCandidateSchema(t: TFunction) {
  return createCandidateSchema(t);
}

export type CreateCandidateFormData = z.infer<
  ReturnType<typeof createCandidateSchema>
>;

export type UpdateCandidateFormData = CreateCandidateFormData;

export const candidateFormToCreatePayload = (
  data: CreateCandidateFormData,
) => ({
  fullName: data.fullName.trim(),
  email: data.email?.trim() || null,
  phone: data.phone?.trim() || null,
  source: data.source as CandidateSource,
  currentTitle: data.currentTitle?.trim() || null,
  yearsOfExperience: data.yearsOfExperience,
  expectedSalary: data.expectedSalary ?? null,
  linkedinUrl: data.linkedinUrl?.trim() || null,
  portfolioUrl: data.portfolioUrl?.trim() || null,
  notes: data.notes?.trim() || null,
});

export const candidateFormToUpdatePayload = (
  data: UpdateCandidateFormData,
) => ({
  fullName: data.fullName.trim(),
  email: data.email?.trim() || "",
  phone: data.phone?.trim() || "",
  source: data.source as CandidateSource,
  currentTitle: data.currentTitle?.trim() || "",
  yearsOfExperience: data.yearsOfExperience,
  expectedSalary: data.expectedSalary ?? null,
  linkedinUrl: data.linkedinUrl?.trim() || "",
  portfolioUrl: data.portfolioUrl?.trim() || "",
  notes: data.notes?.trim() || "",
});
