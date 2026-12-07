import type { EmployeeListFilters } from "./types/employee.types";

export const employeeKeys = {
  all: ["employees"] as const,
  lists: () => [...employeeKeys.all, "list"] as const,
  list: (filters?: EmployeeListFilters) =>
    [...employeeKeys.lists(), filters] as const,
  details: () => [...employeeKeys.all, "detail"] as const,
  detail: (id: number) => [...employeeKeys.details(), id] as const,
  profilePhoto: (id: number) =>
    [...employeeKeys.detail(id), "profilePhoto"] as const,
  lookup: () => [...employeeKeys.all, "lookup"] as const,
  deleted: () => [...employeeKeys.all, "deleted"] as const,
  summary: () => [...employeeKeys.all, "summary"] as const,
} as const;
