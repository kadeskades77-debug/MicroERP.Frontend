export interface PermissionGroupListDto {
  id: number;
  name: string;
  key: string;
  description: string | null;
  isSystem: boolean;
  isRequired: boolean;
  permissions: string[];
}

export interface PermissionGroupDetailDto {
  id: number;
  name: string;
  key: string;
  description: string | null;
  isSystem: boolean;
  isRequired: boolean;
  permissions: string[];
}

export interface CreatePermissionGroupDto {
  name: string;
  key: string;
  description: string;
}

export interface UpdatePermissionGroupDto {
  name: string;
  key: string;
  description: string;
}

export interface PermissionDto {
  id: number;
  key: string;
  name: string;
  description: string | null;
}

export interface AddPermissionsToGroupDto {
  permissionKeys: string[];
}

export interface RemovePermissionsFromGroupDto {
  permissionKeys: string[];
}
