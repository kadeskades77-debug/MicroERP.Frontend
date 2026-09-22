import { apiClient } from "../../../../services/api/apiClient";
import type { ApiResult } from "../../../../services/api/types";
import type {
  CreateSalaryComponentDto,
  SalaryComponentDto,
  UpdateSalaryComponentDto,
} from "../types/salaryComponent.types";

export async function getSalaryComponents(): Promise<
  ApiResult<SalaryComponentDto[]>
> {
  const { data } = await apiClient.get<ApiResult<SalaryComponentDto[]>>(
    "/SalaryComponents",
  );
  return data;
}

export async function getSalaryComponent(
  id: number,
): Promise<ApiResult<SalaryComponentDto>> {
  const { data } = await apiClient.get<ApiResult<SalaryComponentDto>>(
    `/SalaryComponents/${id}`,
  );
  return data;
}

export async function createSalaryComponent(
  request: CreateSalaryComponentDto,
): Promise<ApiResult<SalaryComponentDto>> {
  const response = await apiClient.post<ApiResult<SalaryComponentDto>>(
    "/SalaryComponents",
    request,
  );
  return response.data;
}

export async function updateSalaryComponent(
  id: number,
  request: UpdateSalaryComponentDto,
): Promise<ApiResult<SalaryComponentDto>> {
  const response = await apiClient.put<ApiResult<SalaryComponentDto>>(
    `/SalaryComponents/${id}`,
    request,
  );
  return response.data;
}

export async function deleteSalaryComponent(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/SalaryComponents/${id}`,
  );
  return response.data;
}
