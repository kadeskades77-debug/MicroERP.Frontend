/**
 * Isolated query keys for the Top/Low report. Never shared with the main
 * employee-evaluation query keys (owned by another window).
 */
export const topLowKeys = {
  all: ["employeeEvaluation", "topLow"] as const,
  ranking: (params: unknown) =>
    [...topLowKeys.all, "ranking", params] as const,
};
