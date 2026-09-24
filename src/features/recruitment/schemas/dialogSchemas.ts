import { z } from "zod";

type TFunction = (
  key: string,
  params?: Record<string, string>,
) => string;

/** Required free-text reason (rejection, cancellation). Max 2000 chars. */
export function requiredReasonSchema(t: TFunction) {
  return z.object({
    reason: z
      .string()
      .trim()
      .min(1, t("recruitment.common.reasonRequired"))
      .max(2000, t("common.stringMax", { max: "2000" })),
  });
}

/** Optional notes (screening notes, withdraw notes, no-show notes). */
export function optionalNotesSchema(t: TFunction) {
  return z.object({
    notes: z
      .string()
      .max(2000, t("common.stringMax", { max: "2000" }))
      .nullable()
      .optional(),
  });
}

/** Rejection reason with optional screening notes (reject from Screening). */
export function rejectApplicationSchema(t: TFunction) {
  return z.object({
    reason: z
      .string()
      .trim()
      .min(1, t("recruitment.common.reasonRequired"))
      .max(2000, t("common.stringMax", { max: "2000" })),
    screeningNotes: z
      .string()
      .max(2000, t("common.stringMax", { max: "2000" }))
      .nullable()
      .optional(),
  });
}

export type RequiredReasonFormData = z.infer<
  ReturnType<typeof requiredReasonSchema>
>;

export type OptionalNotesFormData = z.infer<
  ReturnType<typeof optionalNotesSchema>
>;

export type RejectApplicationFormData = z.infer<
  ReturnType<typeof rejectApplicationSchema>
>;
