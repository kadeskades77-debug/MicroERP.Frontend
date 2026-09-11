export const employeeEvaluationKeys = {
  all: ["employeeEvaluation"] as const,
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
} as const;
