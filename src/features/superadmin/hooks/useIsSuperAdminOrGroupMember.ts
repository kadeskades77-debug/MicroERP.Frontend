import { hasAnyPermission, permissions } from "../../../app/authorization";
import { useAuthStore } from "../../auth/store/authStore";

const SUPER_ADMIN_ROLE = "SuperAdmin";

// A2 portal eligibility: SuperAdmin role OR holding either protected
// capability permission (promoters and promotion managers reach the portal
// without the role).
const SUPER_ADMIN_CAPABILITY_PERMISSIONS = [
  permissions.superAdmin.promote,
  permissions.superAdmin.managePromoters,
] as const;

export interface SuperAdminAccessState {
  hasAccess: boolean;
  isLoading: boolean;
  isRoleSuperAdmin: boolean;
  hasCapability: boolean;
}

export function useIsSuperAdminOrGroupMember(): SuperAdminAccessState {
  const { currentUser } = useAuthStore();

  const isRoleSuperAdmin =
    currentUser?.roles.some(
      (role) => role.trim().toLowerCase() === SUPER_ADMIN_ROLE.toLowerCase(),
    ) ?? false;

  const hasCapability = hasAnyPermission(
    currentUser?.permissions,
    SUPER_ADMIN_CAPABILITY_PERMISSIONS,
  );

  return {
    hasAccess: isRoleSuperAdmin || hasCapability,
    isLoading: false,
    isRoleSuperAdmin,
    hasCapability,
  };
}
