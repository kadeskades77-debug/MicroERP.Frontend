import type { LookupDto } from "../../employee/types/employee.types";

export interface DepartmentDto {
  id: number;
  code: string;
  nameAr: string;
  nameEn: string;
  managerEmployeeId: number | null;
  isActive: boolean;
  hasManager: boolean;
}

export interface DepartmentListDto {
  id: number;
  code: string;
  nameAr: string;
  nameEn: string;
  managerName: string | null;
  isActive: boolean;
  employeeCount: number;
}

export interface DepartmentDetailDto extends DepartmentDto {
  managerName: string | null;
  employeeCount: number;
}

export interface DepartmentListFilters {
  search?: string;
  isActive?: boolean | null;
  hasManager?: boolean | null;
}

export interface CreateDepartmentDto {
  nameAr: string;
  nameEn: string;
}

export interface UpdateDepartmentDto {
  nameAr?: string;
  nameEn?: string;
}

export interface AssignDepartmentManagerDto {
  managerEmployeeId: number;
  employeeCurrentDepartmentId?: number;
}

export interface TransferDepartmentManagerDto {
  departmentId: number;
}

export type DepartmentLookupDto = LookupDto;

export function getLocalizedName(
  department: { nameAr: string; nameEn: string },
  language: string,
): string {
  return language === "ar" ? department.nameAr : department.nameEn;
}
