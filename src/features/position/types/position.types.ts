export const PositionAssignmentType = {
  Multiple: 1,
  SinglePerDepartment: 2,
  SingleCompanyWide: 3,
} as const;

export type PositionAssignmentType =
  (typeof PositionAssignmentType)[keyof typeof PositionAssignmentType];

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

function normalizeAssignmentType(
  value: PositionAssignmentType | string | number | null | undefined,
): PositionAssignmentType | null {
  if (value === null || value === undefined) return null;

  if (typeof value === "number") {
    return Object.values(PositionAssignmentType).includes(
      value as PositionAssignmentType,
    )
      ? (value as PositionAssignmentType)
      : null;
  }

  const trimmed = String(value).trim();

  if (trimmed === "") return null;

  if (Object.prototype.hasOwnProperty.call(PositionAssignmentType, trimmed)) {
    return PositionAssignmentType[trimmed as keyof typeof PositionAssignmentType];
  }

  const numeric = Number(trimmed);

  return Object.values(PositionAssignmentType).includes(
    numeric as PositionAssignmentType,
  )
    ? (numeric as PositionAssignmentType)
    : null;
}

export function getAssignmentTypeLabel(
  type: PositionAssignmentType | string | number | null | undefined,
  t: (key: string) => string,
): string {
  const normalized = normalizeAssignmentType(type);

  switch (normalized) {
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
