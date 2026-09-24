import { z } from "zod";

type TFunction = (
  key: string,
  params?: Record<string, string>,
) => string;

function isTodayOrLater(value: string): boolean {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return parsed.getTime() >= today.getTime();
}

export function createOfferSchema(t: TFunction) {
  return z
    .object({
      salary: z
        .number({ message: t("common.required") })
        .positive(t("recruitment.offers.validation.salaryPositive")),

      startDate: z
        .string()
        .min(1, t("common.required"))
        .refine(
          (value) => isTodayOrLater(value),
          t("recruitment.offers.validation.startDateToday"),
        ),

      expiryDate: z
        .string()
        .min(1, t("common.required"))
        .refine(
          (value) => isTodayOrLater(value),
          t("recruitment.offers.validation.expiryDateToday"),
        ),

      benefits: z
        .string()
        .max(2000, t("common.stringMax", { max: "2000" }))
        .nullable()
        .optional(),

      termsNotes: z
        .string()
        .max(2000, t("common.stringMax", { max: "2000" }))
        .nullable()
        .optional(),
    })
    .superRefine((data, ctx) => {
      if (
        data.startDate &&
        data.expiryDate &&
        data.expiryDate < data.startDate
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["expiryDate"],
          message: t("recruitment.offers.validation.expiryBeforeStart"),
        });
      }
    });
}

export function updateOfferSchema(t: TFunction) {
  return createOfferSchema(t);
}

export function offerNotesSchema(t: TFunction) {
  return z.object({
    decisionNotes: z
      .string()
      .max(2000, t("common.stringMax", { max: "2000" }))
      .nullable()
      .optional(),
  });
}

export function rejectOfferSchema(t: TFunction) {
  return z.object({
    decisionNotes: z
      .string()
      .trim()
      .min(1, t("recruitment.offers.validation.rejectionReasonRequired"))
      .max(2000, t("common.stringMax", { max: "2000" })),
  });
}

export type OfferFormData = z.infer<ReturnType<typeof createOfferSchema>>;

export type OfferNotesFormData = z.infer<
  ReturnType<typeof offerNotesSchema>
>;

export type RejectOfferFormData = z.infer<
  ReturnType<typeof rejectOfferSchema>
>;

export const offerFormToCreatePayload = (
  data: OfferFormData,
  jobApplicationId: number,
) => ({
  jobApplicationId,
  salary: data.salary,
  startDate: data.startDate,
  expiryDate: data.expiryDate,
  benefits: data.benefits?.trim() || null,
  termsNotes: data.termsNotes?.trim() || null,
});

export const offerFormToUpdatePayload = (data: OfferFormData) => ({
  salary: data.salary,
  startDate: data.startDate,
  expiryDate: data.expiryDate,
  benefits: data.benefits?.trim() || null,
  termsNotes: data.termsNotes?.trim() || null,
});
