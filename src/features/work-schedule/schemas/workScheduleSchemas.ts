import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createWorkScheduleSchema(t: TFunction) {
  return z
    .object({
      name: z
        .string()
        .min(1, t("common.required"))
        .max(100, t("common.stringMax", { max: "100" })),
      isDefault: z.boolean(),
      firstShiftStart: z.string().min(1, t("common.required")),
      firstShiftEnd: z.string().min(1, t("common.required")),
      isFirstShiftRequired: z.boolean(),
      secondShiftEnabled: z.boolean(),
      secondShiftStart: z.string().optional(),
      secondShiftEnd: z.string().optional(),
      isSecondShiftRequired: z.boolean(),
      lateGraceMinutes: z
        .number()
        .min(0, t("workSchedule.lateGraceMin")),
      earlyLeaveGraceMinutes: z
        .number()
        .min(0, t("workSchedule.earlyLeaveGraceMin")),
      minimumWorkMinutes: z
        .number()
        .min(1, t("workSchedule.minimumWorkMin")),
    })
    .refine(
      (data) => {
        if (data.firstShiftStart && data.firstShiftEnd) {
          return data.firstShiftStart < data.firstShiftEnd;
        }
        return true;
      },
      {
        message: t("workSchedule.firstShiftEndAfterStart"),
        path: ["firstShiftEnd"],
      },
    )
    .refine(
      (data) => {
        if (
          data.secondShiftEnabled &&
          data.secondShiftStart &&
          data.secondShiftEnd
        ) {
          return data.secondShiftStart < data.secondShiftEnd;
        }
        return true;
      },
      {
        message: t("workSchedule.secondShiftEndAfterStart"),
        path: ["secondShiftEnd"],
      },
    )
    .refine(
      (data) => {
        if (
          data.secondShiftEnabled &&
          data.secondShiftStart &&
          data.firstShiftEnd
        ) {
          return data.secondShiftStart >= data.firstShiftEnd;
        }
        return true;
      },
      {
        message: t("workSchedule.secondShiftAfterFirst"),
        path: ["secondShiftStart"],
      },
    )
    .refine(
      (data) => {
        if (data.secondShiftEnabled) {
          return !!data.secondShiftStart && !!data.secondShiftEnd;
        }
        return true;
      },
      {
        message: t("workSchedule.secondShiftBothRequired"),
        path: ["secondShiftEnd"],
      },
    );
}

export type CreateWorkScheduleFormData = z.infer<
  ReturnType<typeof createWorkScheduleSchema>
>;

export function updateWorkScheduleSchema(t: TFunction) {
  return z
    .object({
      name: z
        .string()
        .min(1, t("common.required"))
        .max(100, t("common.stringMax", { max: "100" }))
        .optional(),
      isDefault: z.boolean().optional(),
      firstShiftStart: z.string().optional(),
      firstShiftEnd: z.string().optional(),
      isFirstShiftRequired: z.boolean().optional(),
      secondShiftEnabled: z.boolean().optional(),
      secondShiftStart: z.string().optional(),
      secondShiftEnd: z.string().optional(),
      isSecondShiftRequired: z.boolean().optional(),
      lateGraceMinutes: z.number().min(0).optional(),
      earlyLeaveGraceMinutes: z.number().min(0).optional(),
      minimumWorkMinutes: z.number().min(1).optional(),
    })
    .refine(
      (data) => {
        if (data.firstShiftStart && data.firstShiftEnd) {
          return data.firstShiftStart < data.firstShiftEnd;
        }
        return true;
      },
      {
        message: t("workSchedule.firstShiftEndAfterStart"),
        path: ["firstShiftEnd"],
      },
    )
    .refine(
      (data) => {
        if (data.secondShiftStart && data.secondShiftEnd) {
          return data.secondShiftStart < data.secondShiftEnd;
        }
        return true;
      },
      {
        message: t("workSchedule.secondShiftEndAfterStart"),
        path: ["secondShiftEnd"],
      },
    )
    .refine(
      (data) => {
        if (data.secondShiftStart && data.firstShiftEnd) {
          return data.secondShiftStart >= data.firstShiftEnd;
        }
        return true;
      },
      {
        message: t("workSchedule.secondShiftsMustBeProvidedTogether"),
        path: ["secondShiftStart"],
      },
    );
}

export type UpdateWorkScheduleFormData = z.infer<
  ReturnType<typeof updateWorkScheduleSchema>
>;
