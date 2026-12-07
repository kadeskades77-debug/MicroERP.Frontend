export const payrollPolicyKeys = {
  all: ["payroll-policy"] as const,
  lists: () => [...payrollPolicyKeys.all, "list"] as const,
  details: () => [...payrollPolicyKeys.all, "detail"] as const,
  detail: (id: number) => [...payrollPolicyKeys.details(), id] as const,
} as const;
