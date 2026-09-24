import { z } from "zod";

import { InterviewType } from "../types/recruitment.enums";

type TFunction = (
  key: string,
  params?: Record<string, string>,
) => string;

function isFutureDateTime(value: string): boolean {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.getTime() > Date.now();
}

export function createInterviewSchema(t: TFunction) {
  return z.object({
    interviewType: z
      .number({ message: t("common.required") })
      .refine(
        (value) =>
          Object.values(InterviewType).includes(
            value as InterviewType,
          ),
        t("recruitment.interviews.validation.typeRequired"),
      ),

    interviewerEmployeeId: z
      .number({
        message: t("recruitment.interviews.validation.interviewerRequired"),
      })
      .positive(
        t("recruitment.interviews.validation.interviewerRequired"),
      ),

    scheduledOn: z
      .string()
      .min(1, t("common.required"))
      .refine(
        (value) => isFutureDateTime(value),
        t("recruitment.interviews.validation.scheduledFuture"),
      ),

    durationMinutes: z
      .number({ message: t("common.required") })
      .int(t("recruitment.interviews.validation.durationInteger"))
      .min(1, t("recruitment.interviews.validation.durationRange"))
      .max(1440, t("recruitment.interviews.validation.durationRange")),

    roundNumber: z
      .number({ message: t("common.required") })
      .int(t("recruitment.interviews.validation.roundInteger"))
      .min(1, t("recruitment.interviews.validation.roundMin")),

    meetingLink: z
      .string()
      .max(1000, t("common.stringMax", { max: "1000" }))
      .nullable()
      .optional(),

    location: z
      .string()
      .max(500, t("common.stringMax", { max: "500" }))
      .nullable()
      .optional(),

    notes: z
      .string()
      .max(2000, t("common.stringMax", { max: "2000" }))
      .nullable()
      .optional(),
  });
}

export function rescheduleInterviewSchema(t: TFunction) {
  return z.object({
    scheduledOn: z
      .string()
      .min(1, t("common.required"))
      .refine(
        (value) => isFutureDateTime(value),
        t("recruitment.interviews.validation.scheduledFuture"),
      ),
  });
}

export function cancelInterviewSchema(t: TFunction) {
  return z.object({
    cancelReason: z
      .string()
      .trim()
      .min(1, t("recruitment.interviews.validation.cancelReasonRequired"))
      .max(2000, t("common.stringMax", { max: "2000" })),
  });
}

export function noShowInterviewSchema(t: TFunction) {
  return z.object({
    notes: z
      .string()
      .max(2000, t("common.stringMax", { max: "2000" }))
      .nullable()
      .optional(),
  });
}

export type CreateInterviewFormData = z.infer<
  ReturnType<typeof createInterviewSchema>
>;

export type RescheduleInterviewFormData = z.infer<
  ReturnType<typeof rescheduleInterviewSchema>
>;

export type CancelInterviewFormData = z.infer<
  ReturnType<typeof cancelInterviewSchema>
>;

export type NoShowInterviewFormData = z.infer<
  ReturnType<typeof noShowInterviewSchema>
>;
