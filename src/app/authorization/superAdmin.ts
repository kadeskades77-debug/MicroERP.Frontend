export const superAdminPermissionPrefix = "SuperAdmin.";

const protectedGroupKeys = [
  "SuperAdmin",
  "SuperAdminPromoter",
  "SuperAdminPromotionManagers",
];

const protectedRoleNames = ["SuperAdmin", "SuperAdminPromoter"];

export function isProtectedSuperAdminGroupKey(key: string): boolean {
  const normalized = key.trim().toLowerCase();
  return protectedGroupKeys.some((groupKey) => groupKey.toLowerCase() === normalized);
}

export function isProtectedSuperAdminRoleName(name: string): boolean {
  const normalized = name.trim().toLowerCase();
  return protectedRoleNames.some((roleName) => roleName.toLowerCase() === normalized);
}

export function isProtectedSuperAdminPermissionKey(key: string): boolean {
  return key.trim().toLowerCase().startsWith(superAdminPermissionPrefix.toLowerCase());
}

export function isSuperAdminPromoterRoleName(name: string): boolean {
  return name.trim().toLowerCase() === "superadminpromoter";
}
