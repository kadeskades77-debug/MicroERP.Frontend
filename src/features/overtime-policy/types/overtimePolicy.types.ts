export interface OvertimePolicyDto {
  id: number;
  name: string;
  normalMultiplier: number;
  weekendMultiplier: number;
  minimumWeekendHolidayWorkMinutes: number;
  holidayMultiplier: number;
  workingHoursPerDay: number;
  maxHoursPerDay: number;
  minimumNormalOvertimeMinutes: number;
  requireApproval: boolean;
  isActive: boolean;
  isDefault: boolean;
}

export interface CreateOvertimePolicyDto {
  name: string;
  normalMultiplier: number;
  weekendMultiplier: number;
  minimumWeekendHolidayWorkMinutes: number;
  holidayMultiplier: number;
  workingHoursPerDay: number;
  maxHoursPerDay: number;
  minimumNormalOvertimeMinutes: number;
  requireApproval: boolean;
  isDefault: boolean;
}

export interface UpdateOvertimePolicyDto {
  name?: string | null;
  normalMultiplier?: number | null;
  weekendMultiplier?: number | null;
  minimumWeekendHolidayWorkMinutes?: number | null;
  holidayMultiplier?: number | null;
  workingHoursPerDay?: number | null;
  maxHoursPerDay?: number | null;
  minimumNormalOvertimeMinutes?: number | null;
  requireApproval?: boolean | null;
  isDefault?: boolean | null;
  isActive?: boolean | null;
}

export type { ApiResult } from "../../../services/api/types";
