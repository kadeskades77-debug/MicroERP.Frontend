import { apiClient } from "../../../../services/api/apiClient";
import type { ApiResult } from "../../../../services/api/types";
import type {
  AddRolePermissionGroupsDto,
  CreateRoleDto,
  PermissionGroupDto,
  RemoveRolePermissionGroupDto,
  RoleDetailDto,
  RoleListDto,
  RolePermissionGroupDto,
  UpdateRoleDto,
} from "../types/role.types";

export async function getRoles(): Promise<ApiResult<RoleListDto[]>> {
  const response = await apiClient.get<ApiResult<RoleListDto[]>>("/Roles");
  return response.data;
}

export async function getRoleById(
  roleId: string,
): Promise<ApiResult<RoleDetailDto>> {
  const response = await apiClient.get<ApiResult<RoleDetailDto>>(
    `/Roles/${roleId}`,
  );
  return response.data;
}

export async function createRole(
  request: CreateRoleDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>("/Roles", request);
  return response.data;
}

export async function updateRole(
  roleId: string,
  request: UpdateRoleDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/Roles/${roleId}`,
    request,
  );
  return response.data;
}

export async function deleteRole(
  roleId: string,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/Roles/${roleId}`,
  );
  return response.data;
}

export async function getRolePermissionGroups(
  roleId: string,
): Promise<ApiResult<RolePermissionGroupDto>> {
  const response = await apiClient.get<ApiResult<RolePermissionGroupDto>>(
    `/RolePermissionGroups/role/${roleId}`,
  );
  return response.data;
}

export async function addRolePermissionGroups(
  request: AddRolePermissionGroupsDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    "/RolePermissionGroups/add",
    request,
  );
  return response.data;
}

export async function removeRolePermissionGroup(
  request: RemoveRolePermissionGroupDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    "/RolePermissionGroups/remove",
    { data: request },
  );
  return response.data;
}

export async function removeAllRolePermissionGroups(
  roleId: string,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/RolePermissionGroups/role/${roleId}`,
  );
  return response.data;
}

export async function getAllPermissionGroups(): Promise<
  ApiResult<PermissionGroupDto[]>
> {
  const response =
    await apiClient.get<ApiResult<PermissionGroupDto[]>>(  "/PermissionGroups");
  return response.data;
}
