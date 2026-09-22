import { apiClient } from "../../../../services/api/apiClient";
import type { ApiResult } from "../../../../services/api/types";
import type {
  AddPermissionsToGroupDto,
  CreatePermissionGroupDto,
  PermissionDto,
  PermissionGroupDetailDto,
  PermissionGroupListDto,
  RemovePermissionsFromGroupDto,
  UpdatePermissionGroupDto,
} from "../types/permissionGroup.types";

export async function getPermissionGroups(
  search?: string,
): Promise<ApiResult<PermissionGroupListDto[]>> {
  const response = await apiClient.get<ApiResult<PermissionGroupListDto[]>>(
    "/PermissionGroups",
    { params: { search: search || undefined } },
  );
  return response.data;
}

export async function getPermissionGroupById(
  groupId: number,
): Promise<ApiResult<PermissionGroupDetailDto>> {
  const response = await apiClient.get<ApiResult<PermissionGroupDetailDto>>(
    `/PermissionGroups/${groupId}`,
  );
  return response.data;
}

export async function createPermissionGroup(
  request: CreatePermissionGroupDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    "/PermissionGroups",
    request,
  );
  return response.data;
}

export async function updatePermissionGroup(
  groupId: number,
  request: UpdatePermissionGroupDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/PermissionGroups/${groupId}`,
    request,
  );
  return response.data;
}

export async function deletePermissionGroup(
  groupId: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/PermissionGroups/${groupId}`,
  );
  return response.data;
}

export async function addPermissionsToGroup(
  groupId: number,
  request: AddPermissionsToGroupDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/PermissionGroups/${groupId}/permissions`,
    request,
  );
  return response.data;
}

export async function removePermissionsFromGroup(
  groupId: number,
  request: RemovePermissionsFromGroupDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/PermissionGroups/${groupId}/permissions`,
    { data: request },
  );
  return response.data;
}

export async function removeAllPermissionsFromGroup(
  groupId: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/PermissionGroups/${groupId}/allpermissions`,
  );
  return response.data;
}

export async function getAllPermissions(
  search?: string,
): Promise<ApiResult<PermissionDto[]>> {
  const response = await apiClient.get<ApiResult<PermissionDto[]>>(
    "/Permissions",
    { params: { search: search || undefined } },
  );
  return response.data;
}

export async function getAvailablePermissions(
  groupId: number,
): Promise<ApiResult<PermissionDto[]>> {
  const response = await apiClient.get<ApiResult<PermissionDto[]>>(
    `/Permissions/available/${groupId}`,
  );
  return response.data;
}
