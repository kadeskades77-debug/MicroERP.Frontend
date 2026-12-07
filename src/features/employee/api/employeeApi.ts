import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  ChangeEmployeeStatusDto,
  CreateEmployeeDto,
  CreateEmployeeResultDto,
  EmployeeDto,
  EmployeeListDto,
  EmployeeListFilters,
  EmployeeReportsSummaryDto,
  LookupDto,
  TransferEmployeeDto,
  UpdateEmployeeDto,
  UpdateEmployeeSalaryDto,
} from "../types/employee.types";

export async function getEmployees(
  filters?: EmployeeListFilters,
): Promise<ApiResult<EmployeeListDto[]>> {
  const response = await apiClient.get<ApiResult<EmployeeListDto[]>>(
    "/Employee",
    {
      params: {
        Search: filters?.search,
        SearchBy: filters?.searchBy,
      },
    },
  );
  return response.data;
}

export async function getDeletedEmployees(): Promise<
  ApiResult<EmployeeListDto[]>
> {
  const response = await apiClient.get<ApiResult<EmployeeListDto[]>>(
    "/Employee/deleted",
  );
  return response.data;
}

export async function getEmployeeById(
  id: number,
): Promise<ApiResult<EmployeeDto>> {
  const response = await apiClient.get<ApiResult<EmployeeDto>>(
    `/Employee/${id}`,
  );
  return response.data;
}

export async function createEmployee(
  request: CreateEmployeeDto,
): Promise<ApiResult<CreateEmployeeResultDto>> {
  const response = await apiClient.post<ApiResult<CreateEmployeeResultDto>>(
    "/Employee",
    request,
  );
  return response.data;
}

export async function updateEmployee(
  id: number,
  request: UpdateEmployeeDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/Employee/${id}`,
    request,
  );
  return response.data;
}

export async function deleteEmployee(id: number): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(`/Employee/${id}`);
  return response.data;
}

export async function restoreEmployee(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/Employee/${id}/restore`,
  );
  return response.data;
}

export async function updateEmployeeStatus(
  id: number,
  request: ChangeEmployeeStatusDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/Employee/${id}/status`,
    request,
  );
  return response.data;
}

export async function transferEmployee(
  id: number,
  request: TransferEmployeeDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/Employee/${id}/transfer`,
    request,
  );
  return response.data;
}

export async function updateEmployeeSalary(
  id: number,
  request: UpdateEmployeeSalaryDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/Employee/${id}/salary`,
    request,
  );
  return response.data;
}

export async function getEmployeeLookup(): Promise<ApiResult<LookupDto[]>> {
  const response = await apiClient.get<ApiResult<LookupDto[]>>(
    "/Employee/lookup",
  );
  return response.data;
}

export async function getEmployeeReportsSummary(): Promise<
  ApiResult<EmployeeReportsSummaryDto>
> {
  const response = await apiClient.get<
    ApiResult<EmployeeReportsSummaryDto>
  >("/EmployeeReports/summary");
  return response.data;
}

export async function updateEmployeeWorkSchedule(
  id: number,
  workScheduleId: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/Employee/${id}/work-schedule`,
    null,
    { params: { workScheduleId } },
  );
  return response.data;
}

export async function updateDepartmentEmployeesWorkSchedule(
  departmentId: number,
  workScheduleId: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/Employee/department/${departmentId}/work-schedule`,
    null,
    { params: { workScheduleId } },
  );
  return response.data;
}

export async function getEmployeeProfilePhoto(id: number): Promise<Blob> {
  const response = await apiClient.get<Blob>(
    `/Employee/${id}/profile-photo`,
    { responseType: "blob" },
  );
  return response.data;
}

export async function setEmployeeProfilePhoto(
  id: number,
  file: File,
): Promise<ApiResult<string>> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await apiClient.put<ApiResult<string>>(
    `/Employee/${id}/profile-photo`,
    formData,
  );
  return response.data;
}

export async function deleteEmployeeProfilePhoto(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/Employee/${id}/profile-photo`,
  );
  return response.data;
}

export async function getPositionLookup(): Promise<ApiResult<LookupDto[]>> {
  const response = await apiClient.get<ApiResult<LookupDto[]>>(
    "/Position/lookup",
  );
  return response.data;
}

export async function assignPositionToEmployee(
  positionId: number,
  employeeId: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/Position/${positionId}/employees/${employeeId}`,
  );
  return response.data;
}

export async function removePositionFromEmployee(
  positionId: number,
  employeeId: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/Position/${positionId}/employees/${employeeId}`,
  );
  return response.data;
}
