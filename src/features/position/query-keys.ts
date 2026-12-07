import type { PositionListFilters } from "./types/position.types";

export const positionKeys = {
  all: ["positions"] as const,
  lists: () => [...positionKeys.all, "list"] as const,
  list: (filters?: PositionListFilters) =>
    [...positionKeys.lists(), filters] as const,
  details: () => [...positionKeys.all, "detail"] as const,
  detail: (id: number) => [...positionKeys.details(), id] as const,
  lookup: () => [...positionKeys.all, "lookup"] as const,
  employees: (positionId: number) =>
    [...positionKeys.all, "employees", positionId] as const,
  deleted: (filters?: PositionListFilters) =>
    [...positionKeys.all, "deleted", filters] as const,
} as const;
