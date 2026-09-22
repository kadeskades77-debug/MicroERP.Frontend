import type { ApiResult } from "../../../services/api/types";

export interface EmployeeDto {
  id: number;
  fullName: string;
  userName: string;
  email: string | null;
  phone: string;
  salary: number;
  departmentCode: string;
  departmentName: string;
  positionId: number | null;
  positionCode: string | null;
  positionName: string | null;
  status: EmployeeStatus;
}

export interface EmployeeListDto {
  id: number;
  fullName: string;
  userName: string;
  email: string | null;
  phone: string;
  salary: number;
  positionId: number | null;
  positionCode: string | null;
  positionName: string | null;
  departmentCode: string;
  departmentName: string;
  status: EmployeeStatus;
}

export interface LookupDto {
  value: string;
  text: string;
}

export interface CreateEmployeeDto {
  fullName: string;
  email?: string;
  phone: string;
  salary: number;
  departmentId: number;
}

export interface CreateEmployeeResultDto {
  employeeId: number;
  userName: string;
  generatedPassword: string;
}

export interface UpdateEmployeeDto {
  fullName?: string;
  email?: string;
  phone?: string;
}

export interface UpdateEmployeeSalaryDto {
  salary: number;
}

export interface TransferEmployeeDto {
  departmentId: number;
}

export interface ChangeEmployeeStatusDto {
  status: EmployeeStatus;
}

export const EmployeeStatus = {
  Active: 1,
  OnLeave: 2,
  Suspended: 3,
  Resigned: 4,
  Deactivated: 5,
} as const;

export type EmployeeStatus = (typeof EmployeeStatus)[keyof typeof EmployeeStatus];

export type EmployeeListResponse = ApiResult<EmployeeListDto[]>;
export type EmployeeDetailsResponse = ApiResult<EmployeeDto>;
export type EmployeeLookupResponse = ApiResult<LookupDto[]>;

export type EmployeeSearchBy =
  | "Name"
  | "Email"
  | "Username"
  | "Phone"
  | "Department";

export interface EmployeeListFilters {
  search?: string;
  searchBy?: EmployeeSearchBy;
}

export function getLocalizedName(
  item: { nameAr: string; nameEn: string },
  language: string,
): string {
  return language === "ar" ? item.nameAr : item.nameEn;
}
