export const workforceHistoryKeys = {
  all: ["workforceHistory"] as const,
  list: () => [...workforceHistoryKeys.all, "list"] as const,
} as const;
