import { z } from "zod";

type TFunction = (
  key: string,
  params?: Record<string, string>,
) => string;

/**
 * Application-reference and email fields for the public tracking request.
 * Field rules mirror backend `PublicApplicationTrackingService` validation
 * (non-empty reference; email required and at most 200 characters).
 */
export function createTrackRequestSchema(t: TFunction) {
  return z.object({
    reference: z
      .string()
      .trim()
      .min(
        1,
        t("publicCareers.track.validation.referenceRequired"),
      )
      .max(64, t("common.stringMax", { max: "64" })),

    email: z
      .string()
      .trim()
      .min(1, t("publicCareers.track.validation.emailRequired"))
      .max(200, t("common.stringMax", { max: "200" }))
      .email(t("publicCareers.track.validation.emailInvalid")),
  });
}

export type TrackRequestFormValues = z.infer<
  ReturnType<typeof createTrackRequestSchema>
>;

/** Verification code: exactly six digits (backend contract). */
export function createTrackCodeSchema(t: TFunction) {
  return z.object({
    code: z
      .string()
      .trim()
      .min(1, t("publicCareers.track.validation.codeRequired"))
      .regex(
        /^\d{6}$/,
        t("publicCareers.track.validation.codeInvalid"),
      ),
  });
}

export type TrackCodeFormValues = z.infer<
  ReturnType<typeof createTrackCodeSchema>
>;
