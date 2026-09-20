import type { EmployeeEvaluationFilterDto } from "./types/employeeEvaluation.types";

export const employeeEvaluationKeys = {
  all: ["employeeEvaluation"] as const,
  lists: () => [...employeeEvaluationKeys.all, "list"] as const,
  list: (filter: EmployeeEvaluationFilterDto) =>
    [...employeeEvaluationKeys.lists(), filter] as const,
  details: () => [...employeeEvaluationKeys.all, "detail"] as const,
  detail: (id: number) => [...employeeEvaluationKeys.details(), id] as const,
  statistics: (year: number, month: number) =>
    [...employeeEvaluationKeys.all, "statistics", year, month] as const,
  ranking: (filter: {
    type: number;
    rankingCount?: number;
    departmentId?: number;
    year?: number;
    month?: number;
    groupByDepartment: boolean;
  }) => [...employeeEvaluationKeys.all, "ranking", filter] as const,
  byEmployeeAndMonth: (employeeId: number, year: number, month: number) =>
    [...employeeEvaluationKeys.all, "byEmployeeAndMonth", employeeId, year, month] as const,
  self: {
    all: () => [...employeeEvaluationKeys.all, "self"] as const,
    byPeriod: (periodId: number) =>
      [...employeeEvaluationKeys.self.all(), "period", periodId] as const,
  },
} as const;
