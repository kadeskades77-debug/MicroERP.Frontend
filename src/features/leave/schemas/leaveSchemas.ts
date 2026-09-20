import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createLeaveSchema(t: TFunction) {
  return z
    .object({
      leaveType: z
        .number()
        .min(1, t("common.required"))
        .refine((v) => v >= 1 && v <= 9, t("common.required")),
      startDate: z.string().min(1, t("common.required")),
      endDate: z.string().min(1, t("common.required")),
      reason: z.string().max(500, t("common.stringMax", { max: "500" })).optional(),
    })
    .refine((data) => data.startDate <= data.endDate, {
      message: t("leave.dateRangeInvalid"),
      path: ["endDate"],
    });
}

export type CreateLeaveFormData = z.infer<ReturnType<typeof createLeaveSchema>>;

export function updateLeaveSchema(t: TFunction) {
  return z
    .object({
      leaveType: z
        .number()
        .min(1, t("common.required"))
        .refine((v) => v >= 1 && v <= 9, t("common.required"))
        .optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      reason: z.string().max(500, t("common.stringMax", { max: "500" })).optional(),
    })
    .refine(
      (data) => {
        if (data.startDate && data.endDate) {
          return data.startDate <= data.endDate;
        }
        return true;
      },
      {
        message: t("leave.dateRangeInvalid"),
        path: ["endDate"],
      },
    );
}

export type UpdateLeaveFormData = z.infer<ReturnType<typeof updateLeaveSchema>>;

export function rejectLeaveSchema(t: TFunction) {
  return z.object({
    rejectionReason: z
      .string()
      .min(1, t("leave.rejectionReasonRequired"))
      .max(500, t("common.stringMax", { max: "500" })),
  });
}

export type RejectLeaveFormData = z.infer<ReturnType<typeof rejectLeaveSchema>>;

export function createSpecialLeaveSchema(t: TFunction) {
  return z.object({
    employeeId: z
      .number()
      .min(1, t("common.required")),
    specialLeaveType: z
      .number()
      .min(1, t("common.required")),
    startDate: z.string().min(1, t("common.required")),
    reason: z
      .string()
      .max(500, t("common.stringMax", { max: "500" }))
      .optional(),
  });
}

export type CreateSpecialLeaveFormData = z.infer<
  ReturnType<typeof createSpecialLeaveSchema>
>;

export function createLeaveBalanceSchema(t: TFunction) {
  return z.object({
    year: z
      .number()
      .min(2000, t("common.required"))
      .max(2100, t("common.required")),
    leaveTypeId: z
      .number()
      .min(1, t("common.required")),
    totalDays: z
      .number()
      .min(0, t("leavePolicy.valueMustBeNonNegative")),
  });
}

export type CreateLeaveBalanceFormData = z.infer<
  ReturnType<typeof createLeaveBalanceSchema>
>;

export function updateLeaveBalanceSchema(t: TFunction) {
  return z.object({
    year: z
      .number()
      .min(2000, t("common.required"))
      .max(2100, t("common.required"))
      .optional(),
    leaveTypeId: z
      .number()
      .min(1, t("common.required"))
      .optional(),
    totalDays: z
      .number()
      .min(0, t("leavePolicy.valueMustBeNonNegative"))
      .optional(),
  });
}

export type UpdateLeaveBalanceFormData = z.infer<
  ReturnType<typeof updateLeaveBalanceSchema>
>;
