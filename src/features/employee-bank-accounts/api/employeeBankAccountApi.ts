import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  CreateEmployeeBankAccountDto,
  EmployeeBankAccountDto,
  MyBankAccountDto,
  UpdateEmployeeBankAccountDto,
} from "../types/employeeBankAccount.types";

function employeeBankAccountsPath(employeeId: number): string {
  return `/employees/${employeeId}/bank-accounts`;
}

export async function getEmployeeBankAccounts(
  employeeId: number,
): Promise<ApiResult<EmployeeBankAccountDto[]>> {
  const response = await apiClient.get<
    ApiResult<EmployeeBankAccountDto[]>
  >(employeeBankAccountsPath(employeeId));
  return response.data;
}

export async function createEmployeeBankAccount(
  employeeId: number,
  request: CreateEmployeeBankAccountDto,
): Promise<ApiResult<EmployeeBankAccountDto>> {
  const response = await apiClient.post<
    ApiResult<EmployeeBankAccountDto>
  >(employeeBankAccountsPath(employeeId), request);
  return response.data;
}

export async function updateEmployeeBankAccount(
  employeeId: number,
  id: number,
  request: UpdateEmployeeBankAccountDto,
): Promise<ApiResult<EmployeeBankAccountDto>> {
  const response = await apiClient.put<
    ApiResult<EmployeeBankAccountDto>
  >(`${employeeBankAccountsPath(employeeId)}/${id}`, request);
  return response.data;
}

export async function deleteEmployeeBankAccount(
  employeeId: number,
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `${employeeBankAccountsPath(employeeId)}/${id}`,
  );
  return response.data;
}

export async function setPrimaryEmployeeBankAccount(
  employeeId: number,
  id: number,
): Promise<ApiResult<EmployeeBankAccountDto>> {
  const response = await apiClient.put<
    ApiResult<EmployeeBankAccountDto>
  >(`${employeeBankAccountsPath(employeeId)}/${id}/primary`);
  return response.data;
}

export async function activateEmployeeBankAccount(
  employeeId: number,
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `${employeeBankAccountsPath(employeeId)}/${id}/activate`,
  );
  return response.data;
}

export async function deactivateEmployeeBankAccount(
  employeeId: number,
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `${employeeBankAccountsPath(employeeId)}/${id}/deactivate`,
  );
  return response.data;
}

export async function getMyBankAccounts(): Promise<
  ApiResult<MyBankAccountDto[]>
> {
  const response = await apiClient.get<
    ApiResult<MyBankAccountDto[]>
  >("/my-employee/bank-accounts");
  return response.data;
}
