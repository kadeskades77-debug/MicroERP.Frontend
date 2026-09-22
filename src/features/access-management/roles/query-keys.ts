export const roleKeys = {
  all: ["roles"] as const,
  lists: () => [...roleKeys.all, "list"] as const,
  details: () => [...roleKeys.all, "detail"] as const,
  detail: (id: string) => [...roleKeys.details(), id] as const,
  permissionGroups: (roleId: string) =>
    [...roleKeys.all, "permissionGroups", roleId] as const,
  allPermissionGroups: () => [...roleKeys.all, "allPermissionGroups"] as const,
} as const;
