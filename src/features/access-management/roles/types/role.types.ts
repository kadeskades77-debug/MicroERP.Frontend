export interface RoleListDto {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissionGroupKeys: string[];
}

export interface RoleDetailDto {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissionGroupKeys: string[];
}

export interface CreateRoleDto {
  name: string;
  description: string;
}

export interface UpdateRoleDto {
  name: string;
  description: string;
}

export interface PermissionGroupDto {
  id: number;
  name: string;
  key: string;
  description: string | null;
  isSystem: boolean;
}

export interface RolePermissionGroupDto {
  roleId: string;
  roleName: string;
  permissionGroupKeys: string[];
}

export interface AddRolePermissionGroupsDto {
  roleId: string;
  permissionGroupKeys: string[];
}

export interface RemoveRolePermissionGroupDto {
  roleId: string;
  permissionGroupKey: string;
}
