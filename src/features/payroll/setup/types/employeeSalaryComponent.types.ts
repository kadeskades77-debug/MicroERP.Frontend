export interface EmployeeSalaryComponentDto {
  id: number;
  employeeId: number;
  salaryComponentId: number;
  salaryComponentCode: string;
  salaryComponentName: string;
  salaryComponentType: number;
  effectiveFrom: string;
  effectiveTo: string | null;
  amount: number;
  isActiveComponent: boolean;
}

export interface CreateEmployeeSalaryComponentDto {
  employeeId: number;
  salaryComponentId: number;
  effectiveFrom: string;
  effectiveTo?: string | null;
  amount: number;
  isActiveComponent: boolean;
}

export interface UpdateEmployeeSalaryComponentDto {
  effectiveFrom: string;
  effectiveTo?: string | null;
  amount: number;
  isActiveComponent: boolean;
}
