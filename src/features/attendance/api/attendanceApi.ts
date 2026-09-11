import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  AttendanceDashboardDto,
  AttendanceTrendDto,
  DepartmentAttendanceDashboardDto,
  TopPerformanceEmployeeDto,
} from "../types/attendance.types";

export async function getAttendanceDashboard(
  date?: string,
): Promise<ApiResult<AttendanceDashboardDto>> {
  const response = await apiClient.get<ApiResult<AttendanceDashboardDto>>(
    "/attendance/queries/dashboard",
    { params: { date } },
  );
  return response.data;
}

export async function getAttendanceTrend(
  from?: string,
  to?: string,
): Promise<ApiResult<AttendanceTrendDto[]>> {
  const response = await apiClient.get<ApiResult<AttendanceTrendDto[]>>(
    "/attendance/queries/trend",
    { params: { from, to } },
  );
  return response.data;
}

export async function getDepartmentAttendanceDashboard(
  date?: string,
): Promise<ApiResult<DepartmentAttendanceDashboardDto[]>> {
  const response =
    await apiClient.get<ApiResult<DepartmentAttendanceDashboardDto[]>>(
      "/attendance/queries/department-dashboard",
      { params: { date } },
    );
  return response.data;
}

export async function getTopPerformanceEmployees(
  year: number,
  month: number,
  top?: number,
): Promise<ApiResult<TopPerformanceEmployeeDto[]>> {
  const response =
    await apiClient.get<ApiResult<TopPerformanceEmployeeDto[]>>(
      "/attendance/queries/top-performance",
      { params: { year, month, top } },
    );
  return response.data;
}

export async function getLowPerformanceEmployees(
  year: number,
  month: number,
  top?: number,
): Promise<ApiResult<TopPerformanceEmployeeDto[]>> {
  const response =
    await apiClient.get<ApiResult<TopPerformanceEmployeeDto[]>>(
      "/attendance/queries/low-performance",
      { params: { year, month, top } },
    );
  return response.data;
}
