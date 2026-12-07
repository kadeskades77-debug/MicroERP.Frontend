import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  CreatePayrollPolicyDto,
  PayrollPolicyDto,
  UpdatePayrollPolicyDto,
} from "../types/payrollPolicy.types";

export async function getPayrollPolicies(): Promise<
  ApiResult<PayrollPolicyDto[]>
> {
  const { data } = await apiClient.get<ApiResult<PayrollPolicyDto[]>>(
    "/payroll-policies",
  );
  return data;
}

export async function getPayrollPolicyById(
  id: number,
): Promise<ApiResult<PayrollPolicyDto>> {
  const { data } = await apiClient.get<ApiResult<PayrollPolicyDto>>(
    `/payroll-policies/${id}`,
  );
  return data;
}

export async function createPayrollPolicy(
  dto: CreatePayrollPolicyDto,
): Promise<ApiResult<PayrollPolicyDto>> {
  const { data } = await apiClient.post<ApiResult<PayrollPolicyDto>>(
    "/payroll-policies",
    dto,
  );
  return data;
}

export async function updatePayrollPolicy(
  id: number,
  dto: UpdatePayrollPolicyDto,
): Promise<ApiResult<PayrollPolicyDto>> {
  const { data } = await apiClient.put<ApiResult<PayrollPolicyDto>>(
    `/payroll-policies/${id}`,
    dto,
  );
  return data;
}

export async function deletePayrollPolicy(
  id: number,
): Promise<ApiResult<null>> {
  const { data } = await apiClient.delete<ApiResult<null>>(
    `/payroll-policies/${id}`,
  );
  return data;
}
