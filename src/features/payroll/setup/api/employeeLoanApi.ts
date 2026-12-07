import { apiClient } from "../../../../services/api/apiClient";
import type { ApiResult, PagedResult } from "../../../../services/api/types";
import {
  normalizeEarlyRepaymentStatus,
  normalizeLoanInstallmentStatus,
  normalizeLoanStatus,
} from "../../utils/payrollEnums";
import type {
  CancelEmployeeLoanDto,
  CreateEarlyRepaymentDto,
  CreateEmployeeLoanDto,
  EarlyRepaymentDto,
  EmployeeLoanDto,
  EmployeeLoanFilterDto,
  EmployeeLoanInstallmentDto,
  SuspendEmployeeLoanDto,
  UpdateEmployeeLoanDto,
} from "../types/employeeLoan.types";

type EmployeeLoanWire = Omit<EmployeeLoanDto, "status"> & {
  status: EmployeeLoanDto["status"] | string;
};

type EmployeeLoanInstallmentWire = Omit<
  EmployeeLoanInstallmentDto,
  "status"
> & {
  status: EmployeeLoanInstallmentDto["status"] | string;
};

function mapEmployeeLoan(wire: EmployeeLoanWire): EmployeeLoanDto {
  return { ...wire, status: normalizeLoanStatus(wire.status) };
}

function mapEmployeeLoanInstallment(
  wire: EmployeeLoanInstallmentWire,
): EmployeeLoanInstallmentDto {
  return { ...wire, status: normalizeLoanInstallmentStatus(wire.status) };
}

type EarlyRepaymentWire = Omit<EarlyRepaymentDto, "status"> & {
  status: EarlyRepaymentDto["status"] | string;
};

function mapEarlyRepayment(wire: EarlyRepaymentWire): EarlyRepaymentDto {
  return { ...wire, status: normalizeEarlyRepaymentStatus(wire.status) };
}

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
    ApiResult<PagedResult<EmployeeLoanWire>>
  >("/EmployeeLoans", { params });
  return {
    ...data,
    data: data.data
      ? { ...data.data, items: data.data.items.map(mapEmployeeLoan) }
      : null,
  };
}

export async function getEmployeeLoan(
  id: number,
): Promise<ApiResult<EmployeeLoanDto>> {
  const { data } = await apiClient.get<ApiResult<EmployeeLoanWire>>(
    `/EmployeeLoans/${id}`,
  );
  return {
    ...data,
    data: data.data ? mapEmployeeLoan(data.data) : null,
  };
}

export async function createEmployeeLoan(
  request: CreateEmployeeLoanDto,
): Promise<ApiResult<EmployeeLoanDto>> {
  const response = await apiClient.post<ApiResult<EmployeeLoanWire>>(
    "/EmployeeLoans",
    request,
  );
  return {
    ...response.data,
    data: response.data.data ? mapEmployeeLoan(response.data.data) : null,
  };
}

export async function updateEmployeeLoan(
  id: number,
  request: UpdateEmployeeLoanDto,
): Promise<ApiResult<EmployeeLoanDto>> {
  const response = await apiClient.put<ApiResult<EmployeeLoanWire>>(
    `/EmployeeLoans/${id}`,
    request,
  );
  return {
    ...response.data,
    data: response.data.data ? mapEmployeeLoan(response.data.data) : null,
  };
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
    ApiResult<EmployeeLoanInstallmentWire[]>
  >(`/EmployeeLoans/${loanId}/installments`);
  return {
    ...data,
    data: data.data ? data.data.map(mapEmployeeLoanInstallment) : null,
  };
}

export async function getLoanInstallment(
  id: number,
): Promise<ApiResult<EmployeeLoanInstallmentDto>> {
  const { data } = await apiClient.get<ApiResult<EmployeeLoanInstallmentWire>>(
    `/EmployeeLoans/installments/${id}`,
  );
  return {
    ...data,
    data: data.data ? mapEmployeeLoanInstallment(data.data) : null,
  };
}

export async function getEarlyRepayments(
  loanId: number,
): Promise<ApiResult<EarlyRepaymentDto[]>> {
  const { data } = await apiClient.get<ApiResult<EarlyRepaymentWire[]>>(
    `/EmployeeLoans/${loanId}/early-repayments`,
  );
  return {
    ...data,
    data: data.data ? data.data.map(mapEarlyRepayment) : null,
  };
}

export async function createEarlyRepayment(
  loanId: number,
  request: CreateEarlyRepaymentDto,
): Promise<ApiResult<EarlyRepaymentDto>> {
  const response = await apiClient.post<ApiResult<EarlyRepaymentWire>>(
    `/EmployeeLoans/${loanId}/early-repayments`,
    request,
  );
  return {
    ...response.data,
    data: response.data.data ? mapEarlyRepayment(response.data.data) : null,
  };
}

export async function approveEarlyRepayment(
  requestId: number,
): Promise<ApiResult<EarlyRepaymentDto>> {
  const response = await apiClient.post<ApiResult<EarlyRepaymentWire>>(
    `/EmployeeLoans/early-repayments/${requestId}/approve`,
  );
  return {
    ...response.data,
    data: response.data.data ? mapEarlyRepayment(response.data.data) : null,
  };
}
