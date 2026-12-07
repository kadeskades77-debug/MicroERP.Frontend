import { useAuthStore } from "../../features/auth/store/authStore";
import {
  hasAllPermissions,
  hasPermission,
} from "./authorization";

export function useUserPermissions(): string[] | undefined {
  const { currentUser } = useAuthStore();
  return currentUser?.permissions;
}

export function useHasPermission(permission: string): boolean {
  return hasPermission(useUserPermissions(), permission);
}

export function useHasAllPermissions(
  permissionsToCheck: readonly string[],
): boolean {
  return hasAllPermissions(useUserPermissions(), permissionsToCheck);
}
