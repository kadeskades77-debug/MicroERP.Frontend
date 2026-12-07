export const PartialAttendanceCalculationType = {
  ByDay: 1,
  ByPercentage: 2,
} as const;

export type PartialAttendanceCalculationType =
  (typeof PartialAttendanceCalculationType)[keyof typeof PartialAttendanceCalculationType];

export const PARTIAL_ATTENDANCE_CALCULATION_TYPE_OPTIONS: ReadonlyArray<{
  value: PartialAttendanceCalculationType;
  labelKey: string;
}> = [
  {
    value: PartialAttendanceCalculationType.ByDay,
    labelKey: "payrollPolicy.typeByDay",
  },
  {
    value: PartialAttendanceCalculationType.ByPercentage,
    labelKey: "payrollPolicy.typeByPercentage",
  },
];

export function getCalculationTypeLabel(
  value: number | null | undefined,
  t: (key: string) => string,
): string {
  switch (value) {
    case PartialAttendanceCalculationType.ByDay:
      return t("payrollPolicy.typeByDay");
    case PartialAttendanceCalculationType.ByPercentage:
      return t("payrollPolicy.typeByPercentage");
    default:
      return "-";
  }
}

export interface PayrollPolicyDto {
  id: number;
  name: string;
  workingDays: number;
  workingMinutesPerDay: number;
  monthlyFreeMinutes: number;
  absentDeductionFactor: number;
  enablePartialAttendanceDeduction: boolean;
  partialAttendanceCalculationType: number;
  partialAttendanceCalculationTypeId: number;
  partialAttendanceCalculationTypeName: string;
  partialAttendanceWithPermissionPercentage: number;
  partialAttendanceWithoutPermissionPercentage: number;
  partialAttendanceWithPermissionDeductionFactor: number;
  partialAttendanceWithoutPermissionDeductionFactor: number;
  isDefault: boolean;
  isActive: boolean;
}

export interface CreatePayrollPolicyDto {
  name: string;
  workingDays: number;
  workingMinutesPerDay: number;
  monthlyFreeMinutes: number;
  absentDeductionFactor: number;
  enablePartialAttendanceDeduction: boolean;
  partialAttendanceCalculationType: number;
  partialAttendanceWithPermissionPercentage: number;
  partialAttendanceWithoutPermissionPercentage: number;
  partialAttendanceWithPermissionDeductionFactor: number;
  partialAttendanceWithoutPermissionDeductionFactor: number;
  isDefault: boolean;
}

export interface UpdatePayrollPolicyDto {
  name?: string | null;
  workingDays?: number | null;
  workingMinutesPerDay?: number | null;
  monthlyFreeMinutes?: number | null;
  absentDeductionFactor?: number | null;
  enablePartialAttendanceDeduction?: boolean | null;
  partialAttendanceCalculationType?: number | null;
  partialAttendanceWithPermissionPercentage?: number | null;
  partialAttendanceWithoutPermissionPercentage?: number | null;
  partialAttendanceWithPermissionDeductionFactor?: number | null;
  partialAttendanceWithoutPermissionDeductionFactor?: number | null;
  isDefault?: boolean | null;
  isActive?: boolean | null;
}

export type { ApiResult } from "../../../services/api/types";
