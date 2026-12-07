import { z } from "zod";

import { LeaveType } from "../types/leave.types";

type TFunction = (key: string, params?: Record<string, string>) => string;

const TWO_DECIMALS_EPSILON = 0.0000001;

type PolicyIssue = {
  path: (string | number)[];
  message: string;
};

type PolicyRulesData = {
  daysPerMonth?: number;
  maximumDaysPerYear?: number;
  maximumDaysPerRequest?: number;
  allowNegativeBalance: boolean;
  maxNegativeDays?: number;
};

function hasAtMostTwoDecimals(value: number): boolean {
  return (
    Math.abs(value * 100 - Math.round(value * 100)) < TWO_DECIMALS_EPSILON
  );
}

function isAnnualOrSick(leaveType: number): boolean {
  return leaveType === LeaveType.Annual || leaveType === LeaveType.Sick;
}

function isSpecial(leaveType: number): boolean {
  return (
    leaveType === LeaveType.Maternity ||
    leaveType === LeaveType.Paternity ||
    leaveType === LeaveType.BereavementFirstDegree ||
    leaveType === LeaveType.BereavementSecondDegree ||
    leaveType === LeaveType.Marriage
  );
}

function policyIssues(
  t: TFunction,
  leaveType: number,
  data: PolicyRulesData,
): PolicyIssue[] {
  const issues: PolicyIssue[] = [];

  if (isAnnualOrSick(leaveType)) {
    if (data.daysPerMonth === undefined) {
      issues.push({
        path: ["daysPerMonth"],
        message: t("common.required"),
      });
    }

    if (data.allowNegativeBalance) {
      if (data.maxNegativeDays === undefined) {
        issues.push({
          path: ["maxNegativeDays"],
          message: t("common.required"),
        });
      } else if (data.maxNegativeDays <= 0) {
        issues.push({
          path: ["maxNegativeDays"],
          message: t("leavePolicy.maxNegativeDaysRequired"),
        });
      }
    }

    return issues;
  }

  if (leaveType === LeaveType.Emergency) {
    if (data.maximumDaysPerYear === undefined) {
      issues.push({
        path: ["maximumDaysPerYear"],
        message: t("common.required"),
      });
    }
    return issues;
  }

  if (isSpecial(leaveType) && data.maximumDaysPerRequest === undefined) {
    issues.push({
      path: ["maximumDaysPerRequest"],
      message: t("common.required"),
    });
  }

  return issues;
}

function policyFields(t: TFunction) {
  return {
    daysPerMonth: z
      .number({ message: t("common.required") })
      .min(0, t("leavePolicy.valueMustBeNonNegative"))
      .refine(hasAtMostTwoDecimals, t("leavePolicy.maxTwoDecimals"))
      .optional(),
    maximumDaysPerYear: z
      .number({ message: t("common.required") })
      .min(0, t("leavePolicy.valueMustBeNonNegative"))
      .int(t("leavePolicy.wholeNumberRequired"))
      .optional(),
    maximumDaysPerRequest: z
      .number({ message: t("common.required") })
      .min(0, t("leavePolicy.valueMustBeNonNegative"))
      .int(t("leavePolicy.wholeNumberRequired"))
      .optional(),
    allowNegativeBalance: z.boolean(),
    maxNegativeDays: z
      .number({ message: t("common.required") })
      .min(0, t("leavePolicy.valueMustBeNonNegative"))
      .int(t("leavePolicy.wholeNumberRequired"))
      .optional(),
  };
}

export function createLeavePolicySchema(t: TFunction) {
  return z
    .object({
      leaveType: z
        .number({ message: t("common.required") })
        .min(1, t("common.required")),
      ...policyFields(t),
    })
    .superRefine((data, ctx) => {
      for (const issue of policyIssues(t, data.leaveType, data)) {
        ctx.addIssue({ code: "custom", path: issue.path, message: issue.message });
      }
    });
}

export type CreateLeavePolicyFormData = z.infer<
  ReturnType<typeof createLeavePolicySchema>
>;

export function updateLeavePolicySchema(
  t: TFunction,
  leaveType: number,
) {
  return z
    .object({
      isActive: z.boolean(),
      ...policyFields(t),
    })
    .superRefine((data, ctx) => {
      for (const issue of policyIssues(t, leaveType, data)) {
        ctx.addIssue({ code: "custom", path: issue.path, message: issue.message });
      }
    });
}

export type UpdateLeavePolicyFormData = z.infer<
  ReturnType<typeof updateLeavePolicySchema>
>;
