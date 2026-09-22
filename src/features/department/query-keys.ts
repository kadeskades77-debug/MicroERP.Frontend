import type { DepartmentListFilters } from "./types/department.types";

export const departmentKeys = {
  all: ["departments"] as const,
  lists: () => [...departmentKeys.all, "list"] as const,
  list: (filters?: DepartmentListFilters) =>
    [...departmentKeys.lists(), filters] as const,
  details: () => [...departmentKeys.all, "detail"] as const,
  detail: (id: number) => [...departmentKeys.details(), id] as const,
  deleted: () => [...departmentKeys.all, "deleted"] as const,
  lookup: () => [...departmentKeys.all, "lookup"] as const,
} as const;
