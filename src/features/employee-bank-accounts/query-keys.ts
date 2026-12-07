export const employeeBankAccountKeys = {
  all: (employeeId: number) =>
    ["employeeBankAccounts", employeeId] as const,
  lists: (employeeId: number) =>
    [...employeeBankAccountKeys.all(employeeId), "list"] as const,
  details: (employeeId: number) =>
    [...employeeBankAccountKeys.all(employeeId), "detail"] as const,
  detail: (employeeId: number, id: number) =>
    [...employeeBankAccountKeys.details(employeeId), id] as const,
  my: ["employeeBankAccounts", "my"] as const,
} as const;
