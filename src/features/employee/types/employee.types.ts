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
  workScheduleId: number | null;
  workScheduleName: string | null;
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
  nameAr?: string | null;
  nameEn?: string | null;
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
  Active: "Active",
  OnLeave: "OnLeave",
  Suspended: "Suspended",
  Resigned: "Resigned",
  Deactivated: "Deactivated",
} as const;

export const EMPLOYEE_STATUSES = [
  EmployeeStatus.Active,
  EmployeeStatus.OnLeave,
  EmployeeStatus.Suspended,
  EmployeeStatus.Resigned,
  EmployeeStatus.Deactivated,
] as const;

export type EmployeeStatus = (typeof EmployeeStatus)[keyof typeof EmployeeStatus];

export interface EmployeeByDepartmentDto {
  departmentId: number;
  departmentName: string;
  departmentNameAr?: string;
  employeeCount: number;
}

export interface EmployeeReportsSummaryDto {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  byDepartment: EmployeeByDepartmentDto[];
}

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
  item: { nameAr?: string | null; nameEn?: string | null; text?: string },
  language: string,
): string {
  const name = language === "ar" ? item.nameAr : item.nameEn;
  return name || item.nameAr || item.nameEn || item.text || "";
}
