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

export interface PermissionGroupDto {
  id: number;
  name: string;
  key: string;
  description: string | null;
  isSystem: boolean;
}

export interface EffectivePermissionDto {
  key: string;
  name: string;
  description: string | null;
}

export interface ResetPasswordResultDto {
  password: string;
}
