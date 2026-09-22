export enum PositionAssignmentType {
  Multiple = 1,
  SinglePerDepartment = 2,
  SingleCompanyWide = 3,
}

export interface PositionDto {
  id: number;
  code: string;
  nameAr: string;
  nameEn: string;
  description: string | null;
  assignmentType: PositionAssignmentType;
  isActive: boolean;
}

export interface PositionListDto {
  id: number;
  code: string;
  nameAr: string;
  nameEn: string;
  assignmentType: PositionAssignmentType;
  isActive: boolean;
}

export interface PositionListFilters {
  search?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface CreatePositionDto {
  code: string;
  nameAr: string;
  nameEn: string;
  assignmentType: PositionAssignmentType;
  description?: string;
}

export interface UpdatePositionDto {
  code?: string;
  nameAr?: string;
  nameEn?: string;
  description?: string;
  assignmentType?: PositionAssignmentType;
}

export function getLocalizedName(
  position: { nameAr: string; nameEn: string },
  language: string,
): string {
  return language === "ar" ? position.nameAr : position.nameEn;
}

export function getAssignmentTypeLabel(
  type: PositionAssignmentType,
  t: (key: string) => string,
): string {
  switch (type) {
    case PositionAssignmentType.Multiple:
      return t("position.assignmentTypeMultiple");
    case PositionAssignmentType.SinglePerDepartment:
      return t("position.assignmentTypeSinglePerDepartment");
    case PositionAssignmentType.SingleCompanyWide:
      return t("position.assignmentTypeSingleCompanyWide");
    default:
      return "—";
  }
}

export interface EmployeePositionListDto {
  employeeId: number;
  employeeName: string;
  positionId: number;
  positionName: string;
  departmentName: string;
}
