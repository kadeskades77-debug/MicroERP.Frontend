import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  AuthResponse,
  CurrentUser,
  LoginRequest,
} from "../types/auth.types";

export async function login(
  request: LoginRequest,
): Promise<ApiResult<AuthResponse>> {
  const response = await apiClient.post<ApiResult<AuthResponse>>(
    "/Auth/login",
    request,
  );

  return response.data;
}

export async function getCurrentUser(): Promise<ApiResult<CurrentUser>> {
  const response = await apiClient.get<ApiResult<CurrentUser>>(
    "/Auth/me",
  );

  return response.data;
}