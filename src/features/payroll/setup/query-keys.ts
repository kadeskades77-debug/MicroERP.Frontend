export const salaryComponentKeys = {
  all: ["salaryComponents"] as const,
  lists: () => [...salaryComponentKeys.all, "list"] as const,
  details: () => [...salaryComponentKeys.all, "detail"] as const,
  detail: (id: number) => [...salaryComponentKeys.details(), id] as const,
} as const;

export const employeeSalaryComponentKeys = {
  all: ["employeeSalaryComponents"] as const,
  byEmployee: (employeeId: number) =>
    [...employeeSalaryComponentKeys.all, "employee", employeeId] as const,
} as const;

export const payrollAdjustmentKeys = {
  all: ["payrollAdjustments"] as const,
  lists: () => [...payrollAdjustmentKeys.all, "list"] as const,
  list: (filter: {
    employeeId?: number;
    payrollPeriodId?: number;
    year?: number;
    periodStatus?: number;
    departmentId?: number;
    type?: number;
    search?: string;
    pageNumber?: number;
    pageSize?: number;
  }) => [...payrollAdjustmentKeys.lists(), filter] as const,
  details: () => [...payrollAdjustmentKeys.all, "detail"] as const,
  detail: (id: number) => [...payrollAdjustmentKeys.details(), id] as const,
} as const;

export const employeeLoanKeys = {
  all: ["employeeLoans"] as const,
  lists: () => [...employeeLoanKeys.all, "list"] as const,
  list: (filter: {
    employeeId?: number;
    status?: number;
    search?: string;
    pageNumber?: number;
    pageSize?: number;
  }) => [...employeeLoanKeys.lists(), filter] as const,
  details: () => [...employeeLoanKeys.all, "detail"] as const,
  detail: (id: number) => [...employeeLoanKeys.details(), id] as const,
  installments: (loanId: number) =>
    [...employeeLoanKeys.all, "installments", loanId] as const,
  earlyRepayments: (loanId: number) =>
    [...employeeLoanKeys.all, "earlyRepayments", loanId] as const,
} as const;
