export const SalaryComponentType = {
  Basic: 1,
  Allowance: 2,
  Deduction: 3,
} as const;

export type SalaryComponentType =
  (typeof SalaryComponentType)[keyof typeof SalaryComponentType];

export const CalculationType = {
  FixedAmount: 1,
  Percentage: 2,
} as const;

export type CalculationType =
  (typeof CalculationType)[keyof typeof CalculationType];

export interface SalaryComponentDto {
  id: number;
  nameAr: string;
  nameEn: string;
  code: string;
  type: SalaryComponentType | null;
  calculationType: CalculationType | null;
  isTaxable: boolean;
  isAttendanceRelated: boolean;
  isDefault: boolean;
}

export interface CreateSalaryComponentDto {
  nameAr: string;
  nameEn: string;
  code: string;
  type: SalaryComponentType;
  calculationType: CalculationType;
  isTaxable: boolean;
  isAttendanceRelated: boolean;
  isDefault: boolean;
}

export interface UpdateSalaryComponentDto {
  nameAr: string;
  nameEn: string;
  code: string;
  type: SalaryComponentType;
  calculationType: CalculationType;
  isTaxable: boolean;
  isAttendanceRelated: boolean;
  isDefault: boolean;
}
