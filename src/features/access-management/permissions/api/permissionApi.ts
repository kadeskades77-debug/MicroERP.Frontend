import { apiClient } from "../../../../services/api/apiClient";
import type { ApiResult } from "../../../../services/api/types";
import type { PermissionDto } from "../../permission-groups/types/permissionGroup.types";
import type { UpdatePermissionDto } from "../types/permission.types";

export async function getPermissions(
  search?: string,
): Promise<ApiResult<PermissionDto[]>> {
  const response = await apiClient.get<ApiResult<PermissionDto[]>>(
    "/Permissions",
    { params: { search: search || undefined } },
  );
  return response.data;
}

export async function getPermissionById(
  permissionId: number,
): Promise<ApiResult<PermissionDto>> {
  const response = await apiClient.get<ApiResult<PermissionDto>>(
    `/Permissions/${permissionId}`,
  );
  return response.data;
}

export async function updatePermission(
  permissionId: number,
  request: UpdatePermissionDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/Permissions/${permissionId}`,
    request,
  );
  return response.data;
}
