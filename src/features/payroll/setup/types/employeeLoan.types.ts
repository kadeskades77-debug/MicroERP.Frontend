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
  PaidEarly: 6,
} as const;

export type LoanInstallmentStatus =
  (typeof LoanInstallmentStatus)[keyof typeof LoanInstallmentStatus];

// G6: settlement statuses returned by the backend EarlyRepaymentDto.
export const EarlyRepaymentStatus = {
  Pending: 1,
  Approved: 2,
} as const;

export type EarlyRepaymentStatus =
  (typeof EarlyRepaymentStatus)[keyof typeof EarlyRepaymentStatus];

export interface EmployeeLoanDto {
  id: number;
  employeeId: number;
  employeeName: string;
  title: string;
  totalAmount: number;
  installmentAmount: number;
  paidAmount: number;
  remainingAmount: number;
  numberOfInstallments: number;
  startDate: string;
  status: LoanStatus | null;
  notes: string | null;
}

// Mirrors backend MicroERP CreateEmployeeLoanDto exactly.
// `numberOfInstallments` is intentionally absent: the backend derives it
// from totalAmount / installmentAmount. `installmentAmount` is the backend
// property for the UI's Monthly Deduction field.
export interface CreateEmployeeLoanDto {
  employeeId: number;
  title: string;
  totalAmount: number;
  installmentAmount: number;
  startDate: string;
  notes?: string;
}

export interface UpdateEmployeeLoanDto {
  title?: string;
  notes?: string;
}

export interface SuspendEmployeeLoanDto {
  reason: string;
}

export interface CancelEmployeeLoanDto {
  reason?: string;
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
  employeeLoanId: number;
  installmentNumber: number;
  dueDate: string;
  skippedAt: string | null;
  skipReason: string | null;
  amount: number;
  status: LoanInstallmentStatus | null;
  payrollAdjustmentId: number | null;
  paidAt: string | null;
  notes: string | null;
  rescheduledFromInstallmentId: number | null;
}

// Mirrors backend EarlyRepaymentDto exactly.
export interface EarlyRepaymentDto {
  id: number;
  employeeLoanId: number;
  amount: number;
  status: EarlyRepaymentStatus | null;
  createdOn: string;
  approvedAt: string | null;
  approvedByUserId: string | null;
}

// Mirrors backend CreateEarlyRepaymentDto (0 < amount, whole number only —
// the zod schema enforces the same rules client-side).
export interface CreateEarlyRepaymentDto {
  amount: number;
}
