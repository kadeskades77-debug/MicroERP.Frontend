export const permissionGroupKeys = {
  all: ["permissionGroups"] as const,
  lists: () => [...permissionGroupKeys.all, "list"] as const,
  list: (search?: string) => [...permissionGroupKeys.lists(), search] as const,
  details: () => [...permissionGroupKeys.all, "detail"] as const,
  detail: (id: number) => [...permissionGroupKeys.details(), id] as const,
  groupPermissions: (groupId: number) =>
    [...permissionGroupKeys.all, "groupPermissions", groupId] as const,
  allPermissions: () => [...permissionGroupKeys.all, "allPermissions"] as const,
  availablePermissions: (groupId: number) =>
    [...permissionGroupKeys.all, "availablePermissions", groupId] as const,
} as const;
