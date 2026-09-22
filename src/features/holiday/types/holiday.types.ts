export const HolidayType = {
  Official: 1,
  Company: 2,
  Public: 3,
} as const;

export type HolidayType = (typeof HolidayType)[keyof typeof HolidayType];

export interface HolidayDto {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  type: HolidayType;
  isRecurring: boolean;
  notes: string | null;
}

export interface CreateHolidayDto {
  name: string;
  startDate: string;
  endDate: string;
  type: HolidayType;
  isRecurring: boolean;
  notes?: string;
}

export interface UpdateHolidayDto {
  name?: string;
  startDate?: string;
  endDate?: string;
  type?: HolidayType;
  isRecurring?: boolean;
  notes?: string;
}

export interface HolidayFilterDto {
  type?: HolidayType;
  year?: number;
  isRecurring?: boolean;
}

export type { PagedResult } from "../../../services/api/types";
