import { z } from "zod";

type TFunction = (
  key: string,
  params?: Record<string, string>,
) => string;

const MAX_CV_BYTES = 10 * 1024 * 1024;

export function createPublicApplySchema(t: TFunction) {
  return z.object({
    fullName: z
      .string()
      .trim()
      .min(1, t("publicCareers.apply.validation.fullNameRequired"))
      .max(200, t("common.stringMax", { max: "200" })),

    email: z
      .string()
      .trim()
      .min(1, t("publicCareers.apply.validation.emailRequired"))
      .max(200, t("common.stringMax", { max: "200" }))
      .email(t("publicCareers.apply.validation.emailInvalid")),

    phone: z
      .string()
      .trim()
      .max(20, t("publicCareers.apply.validation.phoneTooLong"))
      .optional()
      .or(z.literal("")),

    yearsOfExperience: z
      .number()
      .int()
      .min(0, t("publicCareers.apply.validation.yoeRange"))
      .max(100, t("publicCareers.apply.validation.yoeRange"))
      .nullable()
      .optional(),

    coverLetter: z
      .string()
      .max(5000, t("publicCareers.apply.validation.coverTooLong"))
      .nullable()
      .optional(),

    cvFile: z
      .instanceof(File, {
        message: t("publicCareers.apply.validation.cvRequired"),
      })
      .refine((file) => file.size > 0, {
        message: t("publicCareers.apply.validation.cvRequired"),
      })
      .refine((file) => file.size <= MAX_CV_BYTES, {
        message: t("publicCareers.apply.validation.cvTooLarge"),
      })
      .refine(
        (file) => {
          const name = file.name.toLowerCase();
          return (
            name.endsWith(".pdf") ||
            name.endsWith(".doc") ||
            name.endsWith(".docx")
          );
        },
        { message: t("publicCareers.apply.validation.cvTypeNotAllowed") },
      ),
  });
}

export type PublicApplyFormValues = z.infer<
  ReturnType<typeof createPublicApplySchema>
>;
