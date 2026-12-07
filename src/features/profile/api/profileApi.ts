import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type { EmployeeDto } from "../../employee/types/employee.types";

export async function getMyProfile(): Promise<EmployeeDto> {
  const response = await apiClient.get<EmployeeDto>(
    "/my-employee/profile",
  );
  return response.data;
}

export async function getMyProfilePhoto(): Promise<Blob> {
  const response = await apiClient.get<Blob>(
    "/my-employee/profile/photo",
    { responseType: "blob" },
  );
  return response.data;
}

export async function setMyProfilePhoto(
  file: File,
): Promise<ApiResult<string>> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await apiClient.put<ApiResult<string>>(
    "/my-employee/profile/photo",
    formData,
  );
  return response.data;
}

export async function deleteMyProfilePhoto(): Promise<
  ApiResult<null>
> {
  const response = await apiClient.delete<ApiResult<null>>(
    "/my-employee/profile/photo",
  );
  return response.data;
}

export async function changeMyPassword(request: {
  currentPassword: string;
  newPassword: string;
}): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    "/my-employee/change-password",
    {
      userId: "",
      currentPassword: request.currentPassword,
      newPassword: request.newPassword,
    },
  );
  return response.data;
}
