/**
 * Checks if the user has a specific permission.
 *
 * @returns `true` if the permission exists in `userPermissions`.
 */
export function hasPermission(
  userPermissions: string[] | null | undefined,
  permission: string,
): boolean {
  if (!userPermissions || userPermissions.length === 0) {
    return false;
  }

  return userPermissions.includes(permission);
}

/**
 * Checks if the user has at least one of the given permissions.
 *
 * @returns `true` if `userPermissions` contains any permission from `permissionsToCheck`.
 */
export function hasAnyPermission(
  userPermissions: string[] | null | undefined,
  permissionsToCheck: readonly string[],
): boolean {
  if (!userPermissions || userPermissions.length === 0) {
    return false;
  }

  if (permissionsToCheck.length === 0) {
    return false;
  }

  return permissionsToCheck.some((p) => userPermissions.includes(p));
}

/**
 * Checks if the user has all of the given permissions.
 *
 * @returns `true` if `userPermissions` contains every permission from `permissionsToCheck`.
 */
export function hasAllPermissions(
  userPermissions: string[] | null | undefined,
  permissionsToCheck: readonly string[],
): boolean {
  if (!userPermissions || userPermissions.length === 0) {
    return false;
  }

  if (permissionsToCheck.length === 0) {
    return true;
  }

  return permissionsToCheck.every((p) => userPermissions.includes(p));
}
