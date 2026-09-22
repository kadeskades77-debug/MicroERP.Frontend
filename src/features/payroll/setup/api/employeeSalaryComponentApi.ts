import { apiClient } from "../../../../services/api/apiClient";
import type { ApiResult } from "../../../../services/api/types";
import type {
  CreateEmployeeSalaryComponentDto,
  EmployeeSalaryComponentDto,
  UpdateEmployeeSalaryComponentDto,
} from "../types/employeeSalaryComponent.types";

export async function getEmployeeSalaryComponents(
  employeeId: number,
): Promise<ApiResult<EmployeeSalaryComponentDto[]>> {
  const { data } = await apiClient.get<
    ApiResult<EmployeeSalaryComponentDto[]>
  >(`/EmployeeSalaryComponents/employee/${employeeId}`);
  return data;
}

export async function createEmployeeSalaryComponent(
  request: CreateEmployeeSalaryComponentDto,
): Promise<ApiResult<EmployeeSalaryComponentDto>> {
  const response = await apiClient.post<
    ApiResult<EmployeeSalaryComponentDto>
  >("/EmployeeSalaryComponents", request);
  return response.data;
}

export async function updateEmployeeSalaryComponent(
  id: number,
  request: UpdateEmployeeSalaryComponentDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/EmployeeSalaryComponents/${id}`,
    request,
  );
  return response.data;
}

export async function deleteEmployeeSalaryComponent(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/EmployeeSalaryComponents/${id}`,
  );
  return response.data;
}
