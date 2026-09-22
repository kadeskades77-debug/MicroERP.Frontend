import { apiClient } from "../../../../services/api/apiClient";
import type { ApiResult, PagedResult } from "../../../../services/api/types";
import type {
  CreatePayrollAdjustmentDto,
  CreatePayrollAdjustmentForAllEmployeesDto,
  PayrollAdjustmentDto,
  PayrollAdjustmentFilterDto,
  UpdatePayrollAdjustmentDto,
} from "../types/payrollAdjustment.types";

export async function getPayrollAdjustments(
  filter: PayrollAdjustmentFilterDto,
): Promise<ApiResult<PagedResult<PayrollAdjustmentDto>>> {
  const params: Record<string, string | number> = {};
  if (filter.employeeId) params.employeeId = filter.employeeId;
  if (filter.payrollPeriodId) params.payrollPeriodId = filter.payrollPeriodId;
  if (filter.type) params.type = filter.type;
  if (filter.search) params.search = filter.search;
  params.pageNumber = filter.pageNumber ?? 1;
  params.pageSize = filter.pageSize ?? 10;

  const { data } = await apiClient.get<
    ApiResult<PagedResult<PayrollAdjustmentDto>>
  >("/payroll-adjustments", { params });
  return data;
}

export async function getPayrollAdjustment(
  id: number,
): Promise<ApiResult<PayrollAdjustmentDto>> {
  const { data } = await apiClient.get<ApiResult<PayrollAdjustmentDto>>(
    `/payroll-adjustments/${id}`,
  );
  return data;
}

export async function createPayrollAdjustment(
  request: CreatePayrollAdjustmentDto,
): Promise<ApiResult<PayrollAdjustmentDto>> {
  const response = await apiClient.post<ApiResult<PayrollAdjustmentDto>>(
    "/payroll-adjustments",
    request,
  );
  return response.data;
}

export async function createPayrollAdjustmentForAllEmployees(
  request: CreatePayrollAdjustmentForAllEmployeesDto,
): Promise<ApiResult<PayrollAdjustmentDto[]>> {
  const response = await apiClient.post<
    ApiResult<PayrollAdjustmentDto[]>
  >("/payroll-adjustments/all-employees", request);
  return response.data;
}

export async function updatePayrollAdjustment(
  id: number,
  request: UpdatePayrollAdjustmentDto,
): Promise<ApiResult<PayrollAdjustmentDto>> {
  const response = await apiClient.put<ApiResult<PayrollAdjustmentDto>>(
    `/payroll-adjustments/${id}`,
    request,
  );
  return response.data;
}

export async function deletePayrollAdjustment(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/payroll-adjustments/${id}`,
  );
  return response.data;
}
