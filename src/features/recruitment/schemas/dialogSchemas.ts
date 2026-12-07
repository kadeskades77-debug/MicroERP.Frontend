import { z } from "zod";

type TFunction = (
  key: string,
  params?: Record<string, string>,
) => string;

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

export type RejectApplicationFormData = z.infer<
  ReturnType<typeof rejectApplicationSchema>
>;
