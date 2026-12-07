export interface UserListDto {
  id: string;
  userName: string;
  email: string;
  fullName: string;
  isActive: boolean;
  isLockedOut: boolean;
  employeeId: number | null;
  employeeName: string | null;
}

export interface UserDetailDto {
  id: string;
  userName: string;
  email: string;
  fullName: string;
  isActive: boolean;
  isLockedOut: boolean;
  employeeId: number | null;
  employeeName: string | null;
  roles: string[];
  directPermissionGroupKeys: string[];
}

export interface CreateUserDto {
  fullName: string;
  email: string;
  password: string;
}

export interface CreateUserResultDto {
  userId: string;
  userName: string;
  email: string;
  password: string;
}

export interface UpdateUserDto {
  fullName: string;
  email: string;
}

export interface ChangeUserNameDto {
  userName: string;
}

export interface UserListFilters {
  search?: string;
  isActive?: boolean;
  pageNumber?: number;
  pageSize?: number;
}

export type { PagedResult } from "../../../../services/api/types";

export interface UserRoleDto {
  id: string;
  name: string;
}

export interface RoleLookupDto {
  id: string;
  name: string;
}

export interface AssignUserRolesDto {
  roleIds: string[];
}

export interface UpdateUserRolesDto {
  userId: string;
  roleIds: string[];
}

// Canonical PermissionGroup shape is owned by the permission-groups feature
// (the domain owner) and shared across features, mirroring the existing
// permissions -> permission-groups type import. Re-exported under the legacy
// local name so existing users-feature consumers keep compiling.
export type {
  PermissionGroupListDto as PermissionGroupDto,
} from "../../permission-groups/types/permissionGroup.types";

export interface EffectivePermissionDto {
  key: string;
  name: string;
  description: string | null;
}

export type EffectivePermissionGroupSource =
  | "Direct"
  | "RoleDerived"
  | "Both";

export interface EffectivePermissionGroupDto {
  permissionGroupId: number;
  key: string;
  name: string;
  source: EffectivePermissionGroupSource;
}

export interface ResetPasswordResultDto {
  password: string;
}
