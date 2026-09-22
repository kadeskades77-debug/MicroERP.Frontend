import { apiClient } from "../../../../services/api/apiClient";
import type { ApiResult, PagedResult } from "../../../../services/api/types";
import type {
  CancelEmployeeLoanDto,
  CreateEmployeeLoanDto,
  EmployeeLoanDto,
  EmployeeLoanFilterDto,
  EmployeeLoanInstallmentDto,
  SuspendEmployeeLoanDto,
  UpdateEmployeeLoanDto,
} from "../types/employeeLoan.types";

export async function getEmployeeLoans(
  filter: EmployeeLoanFilterDto,
): Promise<ApiResult<PagedResult<EmployeeLoanDto>>> {
  const params: Record<string, string | number> = {};
  if (filter.employeeId) params.employeeId = filter.employeeId;
  if (filter.status) params.status = filter.status;
  if (filter.search) params.search = filter.search;
  params.pageNumber = filter.pageNumber ?? 1;
  params.pageSize = filter.pageSize ?? 10;

  const { data } = await apiClient.get<
    ApiResult<PagedResult<EmployeeLoanDto>>
  >("/EmployeeLoans", { params });
  return data;
}

export async function getEmployeeLoan(
  id: number,
): Promise<ApiResult<EmployeeLoanDto>> {
  const { data } = await apiClient.get<ApiResult<EmployeeLoanDto>>(
    `/EmployeeLoans/${id}`,
  );
  return data;
}

export async function createEmployeeLoan(
  request: CreateEmployeeLoanDto,
): Promise<ApiResult<EmployeeLoanDto>> {
  const response = await apiClient.post<ApiResult<EmployeeLoanDto>>(
    "/EmployeeLoans",
    request,
  );
  return response.data;
}

export async function updateEmployeeLoan(
  id: number,
  request: UpdateEmployeeLoanDto,
): Promise<ApiResult<EmployeeLoanDto>> {
  const response = await apiClient.put<ApiResult<EmployeeLoanDto>>(
    `/EmployeeLoans/${id}`,
    request,
  );
  return response.data;
}

export async function suspendEmployeeLoan(
  id: number,
  request: SuspendEmployeeLoanDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/EmployeeLoans/${id}/suspend`,
    request,
  );
  return response.data;
}

export async function resumeEmployeeLoan(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/EmployeeLoans/${id}/resume`,
  );
  return response.data;
}

export async function cancelEmployeeLoan(
  id: number,
  request: CancelEmployeeLoanDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/EmployeeLoans/${id}/cancel`,
    request,
  );
  return response.data;
}

export async function getLoanInstallments(
  loanId: number,
): Promise<ApiResult<EmployeeLoanInstallmentDto[]>> {
  const { data } = await apiClient.get<
    ApiResult<EmployeeLoanInstallmentDto[]>
  >(`/EmployeeLoans/${loanId}/installments`);
  return data;
}

export async function getLoanInstallment(
  id: number,
): Promise<ApiResult<EmployeeLoanInstallmentDto>> {
  const { data } = await apiClient.get<ApiResult<EmployeeLoanInstallmentDto>>(
    `/EmployeeLoans/installments/${id}`,
  );
  return data;
}
