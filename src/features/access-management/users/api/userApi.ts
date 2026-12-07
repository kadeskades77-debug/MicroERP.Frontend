import { apiClient } from "../../../../services/api/apiClient";
import type { ApiResult } from "../../../../services/api/types";
import type {
  AssignUserRolesDto,
  ChangeUserNameDto,
  CreateUserDto,
  CreateUserResultDto,
  EffectivePermissionDto,
  EffectivePermissionGroupDto,
  PagedResult,
  PermissionGroupDto,
  ResetPasswordResultDto,
  RoleLookupDto,
  UpdateUserDto,
  UpdateUserRolesDto,
  UserDetailDto,
  UserListDto,
  UserRoleDto,
} from "../types/user.types";

export async function getUsers(
  filters?: { search?: string; isActive?: boolean; pageNumber?: number; pageSize?: number },
): Promise<ApiResult<PagedResult<UserListDto>>> {
  const response = await apiClient.get<ApiResult<PagedResult<UserListDto>>>(
    "/Auth/users",
    {
      params: {
        search: filters?.search,
        isActive: filters?.isActive,
        pageNumber: filters?.pageNumber ?? 1,
        pageSize: filters?.pageSize ?? 20,
      },
    },
  );
  return response.data;
}

export async function getUserById(
  userId: string,
): Promise<ApiResult<UserDetailDto>> {
  const response = await apiClient.get<ApiResult<UserDetailDto>>(
    `/Auth/users/${userId}`,
  );
  return response.data;
}

export async function createUser(
  request: CreateUserDto,
): Promise<ApiResult<CreateUserResultDto>> {
  const response = await apiClient.post<ApiResult<CreateUserResultDto>>(
    "/Auth/users",
    request,
  );
  return response.data;
}

export async function updateUser(
  userId: string,
  request: UpdateUserDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/Auth/users/${userId}`,
    request,
  );
  return response.data;
}

export async function changeUserName(
  userId: string,
  request: ChangeUserNameDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/Auth/users/${userId}/username`,
    request,
  );
  return response.data;
}

export async function getUserRoles(
  userId: string,
): Promise<ApiResult<UserRoleDto[]>> {
  const response = await apiClient.get<ApiResult<UserRoleDto[]>>(
    `/UserRoles/user/${userId}`,
  );
  return response.data;
}

export async function getAvailableRoles(): Promise<ApiResult<RoleLookupDto[]>> {
  const response = await apiClient.get<ApiResult<RoleLookupDto[]>>(
    "/UserRoles/roles",
  );
  return response.data;
}

export async function assignUserRoles(
  userId: string,
  request: AssignUserRolesDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/UserRoles/${userId}/assign`,
    request,
  );
  return response.data;
}

export async function removeUserRoles(
  userId: string,
  request: AssignUserRolesDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/UserRoles/${userId}/remove`,
    request,
  );
  return response.data;
}

export async function replaceUserRoles(
  request: UpdateUserRolesDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    "/UserRoles/replace",
    request,
  );
  return response.data;
}

export async function getAllPermissionGroups(): Promise<ApiResult<PermissionGroupDto[]>> {
  const response = await apiClient.get<ApiResult<PermissionGroupDto[]>>(
    "/PermissionGroups",
  );
  return response.data;
}

export async function getUserPermissionGroups(
  userId: string,
): Promise<ApiResult<string[]>> {
  const response = await apiClient.get<ApiResult<string[]>>(
    `/UserPermission/${userId}`,
  );
  return response.data;
}

export async function addUserPermissionGroups(
  userId: string,
  permissionGroupKeys: string[],
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    "/UserPermission",
    { userId, permissionGroupKeys },
  );
  return response.data;
}

export async function removeUserPermissionGroup(
  userId: string,
  key: string,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/UserPermission/${userId}/groups/${key}`,
  );
  return response.data;
}

export async function removeAllUserPermissionGroups(
  userId: string,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/UserPermission/${userId}/groups`,
  );
  return response.data;
}

export async function replaceUserPermissionGroups(
  userId: string,
  permissionGroupKeys: string[],
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    "/UserPermission",
    { userId, permissionGroupKeys },
  );
  return response.data;
}

export async function getUserEffectivePermissions(
  userId: string,
): Promise<ApiResult<EffectivePermissionDto[]>> {
  const response = await apiClient.get<ApiResult<EffectivePermissionDto[]>>(
    `/UserPermission/${userId}/effective`,
  );
  return response.data;
}

export async function getUserEffectivePermissionGroups(
  userId: string,
): Promise<ApiResult<EffectivePermissionGroupDto[]>> {
  const response = await apiClient.get<
    ApiResult<EffectivePermissionGroupDto[]>
  >(`/UserPermission/${userId}/groups/effective`);
  return response.data;
}

export async function activateUser(
  userId: string,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/Auth/activate/${userId}`,
  );
  return response.data;
}

export async function deactivateUser(
  userId: string,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/Auth/deactivate/${userId}`,
  );
  return response.data;
}

export async function lockUser(
  userId: string,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/Auth/lock/${userId}`,
  );
  return response.data;
}

export async function unlockUser(
  userId: string,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/Auth/unlock/${userId}`,
  );
  return response.data;
}

export async function resetUserPassword(
  userId: string,
): Promise<ApiResult<ResetPasswordResultDto>> {
  const response = await apiClient.post<ApiResult<ResetPasswordResultDto>>(
    `/Auth/reset-password/${userId}`,
  );
  return response.data;
}
