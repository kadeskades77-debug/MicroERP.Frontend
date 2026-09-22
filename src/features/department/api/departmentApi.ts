import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  AssignDepartmentManagerDto,
  CreateDepartmentDto,
  DepartmentDetailDto,
  DepartmentDto,
  DepartmentListDto,
  DepartmentListFilters,
  TransferDepartmentManagerDto,
  UpdateDepartmentDto,
} from "../types/department.types";
import type { LookupDto } from "../../employee/types/employee.types";

export async function getDepartments(
  filters?: DepartmentListFilters,
): Promise<ApiResult<DepartmentListDto[]>> {
  const response = await apiClient.get<ApiResult<DepartmentListDto[]>>(
    "/Departments",
    {
      params: {
        Search: filters?.search,
        IsActive: filters?.isActive ?? undefined,
        HasManager: filters?.hasManager ?? undefined,
      },
    },
  );
  return response.data;
}

export async function getDepartmentById(
  id: number,
): Promise<ApiResult<DepartmentDetailDto>> {
  const [deptResult, lookupResult] = await Promise.all([
    apiClient.get<ApiResult<DepartmentDto>>(`/Departments/${id}`),
    apiClient.get<ApiResult<DepartmentListDto[]>>("/Departments", {
      params: { Search: "" },
    }),
  ]);

  const dept = deptResult.data.data;
  const allDepts = lookupResult.data.data ?? [];
  const listEntry = allDepts.find((d) => d.id === id);

  if (!dept) {
    return deptResult.data as ApiResult<DepartmentDetailDto>;
  }

  const enriched: DepartmentDetailDto = {
    ...dept,
    managerName: listEntry?.managerName ?? null,
    employeeCount: listEntry?.employeeCount ?? 0,
  };

  return {
    ...deptResult.data,
    data: enriched,
  };
}

export async function createDepartment(
  request: CreateDepartmentDto,
): Promise<ApiResult<DepartmentDto>> {
  const response = await apiClient.post<ApiResult<DepartmentDto>>(
    "/Departments",
    request,
  );
  return response.data;
}

export async function updateDepartment(
  id: number,
  request: UpdateDepartmentDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/Departments/${id}`,
    request,
  );
  return response.data;
}

export async function deleteDepartment(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/Departments/${id}`,
  );
  return response.data;
}

export async function restoreDepartment(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/Departments/${id}/restore`,
  );
  return response.data;
}

export async function getDeletedDepartments(): Promise<
  ApiResult<DepartmentListDto[]>
> {
  const response = await apiClient.get<ApiResult<DepartmentListDto[]>>(
    "/Departments/deleted",
  );
  return response.data;
}

export async function assignDepartmentManager(
  departmentId: number,
  request: AssignDepartmentManagerDto,
): Promise<ApiResult<DepartmentDto>> {
  const response = await apiClient.put<ApiResult<DepartmentDto>>(
    `/Departments/${departmentId}/manager`,
    request,
  );
  return response.data;
}

export async function transferDepartmentManager(
  managerEmployeeId: number,
  request: TransferDepartmentManagerDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.put<ApiResult<null>>(
    `/Departments/${managerEmployeeId}/transfer-manager`,
    request,
  );
  return response.data;
}

export async function getDepartmentLookup(): Promise<ApiResult<LookupDto[]>> {
  const response = await apiClient.get<ApiResult<LookupDto[]>>(
    "/Departments/lookup",
  );
  return response.data;
}

export async function getEmployeeLookup(): Promise<ApiResult<LookupDto[]>> {
  const response = await apiClient.get<ApiResult<LookupDto[]>>(
    "/Employee/lookup",
  );
  return response.data;
}
