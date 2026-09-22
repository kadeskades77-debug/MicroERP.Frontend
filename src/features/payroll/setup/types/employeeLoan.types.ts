export const LoanStatus = {
  Active: 1,
  Completed: 2,
  Suspended: 3,
  Cancelled: 4,
} as const;

export type LoanStatus = (typeof LoanStatus)[keyof typeof LoanStatus];

export const LoanInstallmentStatus = {
  Pending: 1,
  Applied: 2,
  Paid: 3,
  Skipped: 4,
  Cancelled: 5,
} as const;

export type LoanInstallmentStatus =
  (typeof LoanInstallmentStatus)[keyof typeof LoanInstallmentStatus];

export interface EmployeeLoanDto {
  id: number;
  employeeId: number;
  employeeName: string;
  title: string;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  numberOfInstallments: number;
  monthlyDeduction: number;
  startDate: string;
  status: LoanStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateEmployeeLoanDto {
  employeeId: number;
  title: string;
  totalAmount: number;
  numberOfInstallments: number;
  monthlyDeduction: number;
  startDate: string;
  notes?: string;
}

export interface UpdateEmployeeLoanDto {
  title: string;
  totalAmount: number;
  numberOfInstallments: number;
  monthlyDeduction: number;
  startDate: string;
  notes?: string;
}

export interface SuspendEmployeeLoanDto {
  reason: string;
}

export interface CancelEmployeeLoanDto {
  reason: string;
}

export interface EmployeeLoanFilterDto {
  employeeId?: number;
  status?: LoanStatus;
  search?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface EmployeeLoanInstallmentDto {
  id: number;
  loanId: number;
  installmentNumber: number;
  dueDate: string;
  amount: number;
  status: LoanInstallmentStatus;
  isSkipped: boolean;
  skipReason: string | null;
  payrollAdjustmentId: number | null;
  paidAt: string | null;
  notes: string | null;
  rescheduledFromInstallmentId: number | null;
}
