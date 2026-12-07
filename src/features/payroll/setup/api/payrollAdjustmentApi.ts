import { apiClient } from "../../../../services/api/apiClient";
import type { ApiResult, PagedResult } from "../../../../services/api/types";
import {
  normalizeAdjustmentTargetingMode,
  normalizeAdjustmentType,
} from "../../utils/payrollEnums";
import type {
  BatchAdjustmentResultDto,
  CreatePayrollAdjustmentDto,
  CreatePayrollAdjustmentForAllEmployeesDto,
  PayrollAdjustmentDto,
  PayrollAdjustmentFilterDto,
  UpdatePayrollAdjustmentDto,
} from "../types/payrollAdjustment.types";

type PayrollAdjustmentWire = Omit<PayrollAdjustmentDto, "type"> & {
  type: PayrollAdjustmentDto["type"] | string;
};

type BatchAdjustmentResultWire = Omit<
  BatchAdjustmentResultDto,
  "targetingMode" | "created"
> & {
  targetingMode: BatchAdjustmentResultDto["targetingMode"] | string;
  created: PayrollAdjustmentWire[];
};

function mapPayrollAdjustment(
  wire: PayrollAdjustmentWire,
): PayrollAdjustmentDto {
  return { ...wire, type: normalizeAdjustmentType(wire.type) };
}

function mapBatchAdjustmentResult(
  wire: BatchAdjustmentResultWire,
): BatchAdjustmentResultDto {
  return {
    ...wire,
    targetingMode: normalizeAdjustmentTargetingMode(wire.targetingMode),
    created: wire.created.map(mapPayrollAdjustment),
  };
}

export async function getPayrollAdjustments(
  filter: PayrollAdjustmentFilterDto,
): Promise<ApiResult<PagedResult<PayrollAdjustmentDto>>> {
  const params: Record<string, string | number> = {};
  if (filter.employeeId) params.employeeId = filter.employeeId;
  if (filter.payrollPeriodId) params.payrollPeriodId = filter.payrollPeriodId;
  if (filter.year) params.year = filter.year;
  if (filter.periodStatus) params.periodStatus = filter.periodStatus;
  if (filter.departmentId) params.departmentId = filter.departmentId;
  if (filter.type) params.type = filter.type;
  if (filter.search) params.search = filter.search;
  params.pageNumber = filter.pageNumber ?? 1;
  params.pageSize = filter.pageSize ?? 10;

  const { data } = await apiClient.get<
    ApiResult<PagedResult<PayrollAdjustmentWire>>
  >("/payroll-adjustments", { params });
  return {
    ...data,
    data: data.data
      ? { ...data.data, items: data.data.items.map(mapPayrollAdjustment) }
      : null,
  };
}

export async function getPayrollAdjustment(
  id: number,
): Promise<ApiResult<PayrollAdjustmentDto>> {
  const { data } = await apiClient.get<ApiResult<PayrollAdjustmentWire>>(
    `/payroll-adjustments/${id}`,
  );
  return {
    ...data,
    data: data.data ? mapPayrollAdjustment(data.data) : null,
  };
}

export async function createPayrollAdjustment(
  request: CreatePayrollAdjustmentDto,
): Promise<ApiResult<PayrollAdjustmentDto>> {
  const response = await apiClient.post<ApiResult<PayrollAdjustmentWire>>(
    "/payroll-adjustments",
    request,
  );
  return {
    ...response.data,
    data: response.data.data ? mapPayrollAdjustment(response.data.data) : null,
  };
}

export async function createPayrollAdjustmentBatch(
  request: CreatePayrollAdjustmentForAllEmployeesDto,
): Promise<ApiResult<BatchAdjustmentResultDto>> {
  const { data } = await apiClient.post<ApiResult<BatchAdjustmentResultWire>>(
    "/payroll-adjustments/batch",
    request,
  );
  return {
    ...data,
    data: data.data ? mapBatchAdjustmentResult(data.data) : null,
  };
}

export async function createPayrollAdjustmentForAllEmployees(
  request: CreatePayrollAdjustmentForAllEmployeesDto,
): Promise<ApiResult<BatchAdjustmentResultDto>> {
  const { data } = await apiClient.post<ApiResult<BatchAdjustmentResultWire>>(
    "/payroll-adjustments/all-employees",
    request,
  );
  return {
    ...data,
    data: data.data ? mapBatchAdjustmentResult(data.data) : null,
  };
}

export async function updatePayrollAdjustment(
  id: number,
  request: UpdatePayrollAdjustmentDto,
): Promise<ApiResult<PayrollAdjustmentDto>> {
  const response = await apiClient.put<ApiResult<PayrollAdjustmentWire>>(
    `/payroll-adjustments/${id}`,
    request,
  );
  return {
    ...response.data,
    data: response.data.data ? mapPayrollAdjustment(response.data.data) : null,
  };
}

export async function deletePayrollAdjustment(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/payroll-adjustments/${id}`,
  );
  return response.data;
}
