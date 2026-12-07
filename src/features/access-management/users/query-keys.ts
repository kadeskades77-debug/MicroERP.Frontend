import type { UserListFilters } from "./types/user.types";

export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (filters?: UserListFilters) =>
    [...userKeys.lists(), filters] as const,
  details: () => [...userKeys.all, "detail"] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
  roles: (userId: string) => [...userKeys.all, "roles", userId] as const,
  availableRoles: () => [...userKeys.all, "availableRoles"] as const,
  permissionGroups: (userId: string) =>
    [...userKeys.all, "permissionGroups", userId] as const,
  allPermissionGroups: () => [...userKeys.all, "allPermissionGroups"] as const,
  effectivePermissions: (userId: string) =>
    [...userKeys.all, "effectivePermissions", userId] as const,
  effectivePermissionGroups: (userId: string) =>
    [...userKeys.all, "effectivePermissionGroups", userId] as const,
} as const;
