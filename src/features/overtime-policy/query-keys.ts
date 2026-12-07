export const overtimePolicyKeys = {
  all: ["overtime-policy"] as const,
  lists: () => [...overtimePolicyKeys.all, "list"] as const,
  list: () => [...overtimePolicyKeys.lists()] as const,
  details: () => [...overtimePolicyKeys.all, "detail"] as const,
  detail: (id: number) => [...overtimePolicyKeys.details(), id] as const,
} as const;
