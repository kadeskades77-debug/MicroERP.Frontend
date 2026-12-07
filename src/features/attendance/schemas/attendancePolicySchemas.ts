import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

function nonNegativeInt(t: TFunction) {
  return z
    .number()
    .int(t("attendance.policy.valueMustBeWholeNumber"))
    .min(0, t("attendance.policy.valueMustBeNonNegative"));
}

function positiveInt(t: TFunction) {
  return z
    .number()
    .int(t("attendance.policy.valueMustBeWholeNumber"))
    .min(1, t("attendance.policy.valueMustBeGreaterThanZero"));
}

function score(t: TFunction) {
  return z
    .number()
    .int(t("attendance.policy.valueMustBeWholeNumber"))
    .min(0, t("attendance.policy.valueMustBeBetweenZeroAnd100"))
    .max(100, t("attendance.policy.valueMustBeBetweenZeroAnd100"));
}

function policyShape(t: TFunction) {
  return {
    name: z
      .string()
      .min(1, t("common.required"))
      .max(100, t("common.stringMax", { max: "100" })),
    absentPenaltyPoints: nonNegativeInt(t),
    partialAttendancePenaltyPoints: nonNegativeInt(t),
    unpaidLeavePenaltyPoints: z
      .number()
      .min(0, t("attendance.policy.valueMustBeNonNegative")),
    monthlyAnnualLeaveLimit: nonNegativeInt(t),
    annualLeavePenaltyPoints: nonNegativeInt(t),
    monthlySickLeaveLimit: nonNegativeInt(t),
    sickLeavePenaltyPoints: nonNegativeInt(t),
    missingCheckInPenaltyPoints: nonNegativeInt(t),
    missingCheckOutPenaltyPoints: nonNegativeInt(t),
    lateGraceMinutes: nonNegativeInt(t),
    lateMinutesPerPenaltyPoint: positiveInt(t),
    lostTimeGraceMinutes: nonNegativeInt(t),
    lostMinutesPerPenaltyPoint: positiveInt(t),
    monthlyEarlyLeaveLimit: nonNegativeInt(t),
    earlyLeavePenaltyPoints: nonNegativeInt(t),
    minimumWorkMinutes: positiveInt(t),
    minimumPerformanceScore: score(t),
    maximumPerformanceScore: score(t),
    isDefault: z.boolean(),
  };
}

export function createAttendancePolicySchema(t: TFunction) {
  return z.object(policyShape(t));
}

export type CreateAttendancePolicyFormData = z.infer<
  ReturnType<typeof createAttendancePolicySchema>
>;

export function updateAttendancePolicySchema(t: TFunction) {
  const shape = policyShape(t);
  return z.object({
    name: shape.name.optional(),
    absentPenaltyPoints: shape.absentPenaltyPoints.optional(),
    partialAttendancePenaltyPoints:
      shape.partialAttendancePenaltyPoints.optional(),
    unpaidLeavePenaltyPoints: shape.unpaidLeavePenaltyPoints.optional(),
    monthlyAnnualLeaveLimit: shape.monthlyAnnualLeaveLimit.optional(),
    annualLeavePenaltyPoints: shape.annualLeavePenaltyPoints.optional(),
    monthlySickLeaveLimit: shape.monthlySickLeaveLimit.optional(),
    sickLeavePenaltyPoints: shape.sickLeavePenaltyPoints.optional(),
    missingCheckInPenaltyPoints: shape.missingCheckInPenaltyPoints.optional(),
    missingCheckOutPenaltyPoints: shape.missingCheckOutPenaltyPoints.optional(),
    lateGraceMinutes: shape.lateGraceMinutes.optional(),
    lateMinutesPerPenaltyPoint: shape.lateMinutesPerPenaltyPoint.optional(),
    lostTimeGraceMinutes: shape.lostTimeGraceMinutes.optional(),
    lostMinutesPerPenaltyPoint: shape.lostMinutesPerPenaltyPoint.optional(),
    monthlyEarlyLeaveLimit: shape.monthlyEarlyLeaveLimit.optional(),
    earlyLeavePenaltyPoints: shape.earlyLeavePenaltyPoints.optional(),
    minimumWorkMinutes: shape.minimumWorkMinutes.optional(),
    minimumPerformanceScore: shape.minimumPerformanceScore.optional(),
    maximumPerformanceScore: shape.maximumPerformanceScore.optional(),
    isDefault: shape.isDefault.optional(),
  });
}

export type UpdateAttendancePolicyFormData = z.infer<
  ReturnType<typeof updateAttendancePolicySchema>
>;
