import { z } from "zod";

import { EmploymentType } from "../types/recruitment.enums";

type TFunction = (
  key: string,
  params?: Record<string, string>,
) => string;

const emptyToNull = (value: unknown): string | null => {
  if (value === "" || value === undefined) return null;
  return value as string;
};

const emptyToNullNumber = (value: unknown): number | null => {
  if (value === "" || value === undefined || value === null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

export function createVacancySchema(t: TFunction) {
  return z
    .object({
      code: z
        .string()
        .trim()
        .min(1, t("common.required"))
        .max(50, t("common.stringMax", { max: "50" })),

      titleEn: z
        .string()
        .trim()
        .min(1, t("common.required"))
        .max(200, t("common.stringMax", { max: "200" })),

      titleAr: z
        .string()
        .trim()
        .min(1, t("common.required"))
        .max(200, t("common.stringMax", { max: "200" })),

      employmentType: z
        .number({ message: t("common.required") })
        .refine(
          (value) =>
            Object.values(EmploymentType).includes(
              value as EmploymentType,
            ),
          t("recruitment.vacancies.validation.employmentTypeRequired"),
        ),

      numberOfOpenings: z
        .number({ message: t("common.required") })
        .int(t("recruitment.vacancies.validation.openingsInteger"))
        .min(1, t("recruitment.vacancies.validation.openingsMin")),

      departmentId: z
        .number({ message: t("recruitment.vacancies.validation.departmentRequired") })
        .positive(t("recruitment.vacancies.validation.departmentRequired")),

      positionId: z
        .number({ message: t("recruitment.vacancies.validation.positionRequired") })
        .positive(t("recruitment.vacancies.validation.positionRequired")),

      location: z.string().max(200, t("common.stringMax", { max: "200" })).optional(),

      expiresOn: z
        .string()
        .nullable()
        .optional()
        .refine(
          (value) => {
            if (value === null || value === undefined || value === "") return true;
            return !Number.isNaN(new Date(value).getTime());
          },
          t("recruitment.vacancies.validation.expiresOnInvalid"),
        ),

      notes: z
        .string()
        .max(2000, t("common.stringMax", { max: "2000" }))
        .optional(),

      hiringManagerEmployeeId: z
        .number()
        .positive()
        .nullable()
        .optional(),

      recruiterEmployeeId: z
        .number()
        .positive()
        .nullable()
        .optional(),

      salaryMin: z
        .number()
        .positive(t("recruitment.vacancies.validation.salaryPositive"))
        .nullable()
        .optional(),

      salaryMax: z
        .number()
        .positive(t("recruitment.vacancies.validation.salaryPositive"))
        .nullable()
        .optional(),

      descriptionEn: z
        .string()
        .max(5000, t("common.stringMax", { max: "5000" }))
        .optional(),

      descriptionAr: z
        .string()
        .max(5000, t("common.stringMax", { max: "5000" }))
        .optional(),

      requirements: z
        .string()
        .max(5000, t("common.stringMax", { max: "5000" }))
        .optional(),
    })
    .superRefine((data, ctx) => {
      if (
        data.salaryMin != null &&
        data.salaryMax != null &&
        data.salaryMin > data.salaryMax
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["salaryMin"],
          message: t("recruitment.vacancies.validation.salaryMinMax"),
        });
      }
    });
}

export function updateVacancySchema(t: TFunction) {
  return createVacancySchema(t);
}

export type CreateVacancyFormData = z.infer<
  ReturnType<typeof createVacancySchema>
>;

export type UpdateVacancyFormData = CreateVacancyFormData;

export const vacancyFormToCreatePayload = (
  data: CreateVacancyFormData,
) => ({
  code: data.code.trim(),
  titleEn: data.titleEn.trim(),
  titleAr: data.titleAr.trim(),
  employmentType: data.employmentType as EmploymentType,
  numberOfOpenings: data.numberOfOpenings,
  departmentId: data.departmentId,
  positionId: data.positionId,
  location: data.location?.trim() || null,
  expiresOn: emptyToNull(data.expiresOn),
  notes: data.notes?.trim() || null,
  hiringManagerEmployeeId: data.hiringManagerEmployeeId ?? null,
  recruiterEmployeeId: data.recruiterEmployeeId ?? null,
  minSalary: data.salaryMin ?? null,
  maxSalary: data.salaryMax ?? null,
  descriptionEn: data.descriptionEn?.trim() || null,
  descriptionAr: data.descriptionAr?.trim() || null,
  requirements: data.requirements?.trim() || null,
});

export const vacancyFormToUpdatePayload = (
  data: UpdateVacancyFormData,
) => ({
  code: data.code.trim(),
  titleEn: data.titleEn.trim(),
  titleAr: data.titleAr.trim(),
  employmentType: data.employmentType as EmploymentType,
  numberOfOpenings: data.numberOfOpenings,
  departmentId: data.departmentId,
  positionId: data.positionId,
  location: data.location?.trim() || null,
  expiresOn: emptyToNull(data.expiresOn),
  notes: data.notes?.trim() || null,
  hiringManagerEmployeeId: data.hiringManagerEmployeeId ?? null,
  recruiterEmployeeId: data.recruiterEmployeeId ?? null,
  minSalary: emptyToNullNumber(data.salaryMin),
  maxSalary: emptyToNullNumber(data.salaryMax),
  descriptionEn: data.descriptionEn?.trim() || null,
  descriptionAr: data.descriptionAr?.trim() || null,
  requirements: data.requirements?.trim() || null,
});
