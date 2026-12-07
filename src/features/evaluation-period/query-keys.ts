export const evaluationPeriodKeys = {
  all: ["evaluationPeriod"] as const,
  lists: () => [...evaluationPeriodKeys.all, "list"] as const,
  list: () => [...evaluationPeriodKeys.lists()] as const,
  selfList: () => [...evaluationPeriodKeys.lists(), "self"] as const,
  details: () => [...evaluationPeriodKeys.all, "detail"] as const,
  detail: (id: number) => [...evaluationPeriodKeys.details(), id] as const,
  latestClosed: () => [...evaluationPeriodKeys.all, "latestClosed"] as const,
} as const;
