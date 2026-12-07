export interface EmployeeBankAccountDto {
  id: number;
  employeeId: number;
  bankName: string;
  branchName: string | null;
  accountNumber: string;
  iban: string | null;
  isPrimary: boolean;
  isActive: boolean;
  createdOn: string;
  modifiedOn: string | null;
}

export interface MyBankAccountDto {
  id: number;
  bankName: string;
  branchName: string | null;
  maskedAccountNumber: string;
  maskedIban: string | null;
  isPrimary: boolean;
  isActive: boolean;
}

export interface CreateEmployeeBankAccountDto {
  bankName: string;
  branchName: string | null;
  accountNumber: string;
  iban: string | null;
  isPrimary: boolean;
}

export interface UpdateEmployeeBankAccountDto {
  bankName: string;
  branchName: string | null;
  accountNumber: string;
  iban: string | null;
}
