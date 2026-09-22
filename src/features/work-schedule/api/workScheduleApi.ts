import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type { EmployeeListDto } from "../../employee/types/employee.types";
import type {
  CreateWorkScheduleDto,
  UpdateWorkScheduleDto,
  WorkScheduleDto,
  WorkScheduleFilterDto,
} from "../types/workSchedule.types";

export async function getWorkSchedules(
  filters?: WorkScheduleFilterDto,
): Promise<WorkScheduleDto[]> {
  const params: Record<string, string | boolean> = {};
  if (filters?.name !== undefined && filters.name !== "")
    params.Name = filters.name;
  if (filters?.isDefault !== undefined)
    params.IsDefault = filters.isDefault;

  const response = await apiClient.get<WorkScheduleDto[]>(
    "/hr/work-schedules",
    { params },
  );
  return response.data;
}

export async function getWorkScheduleById(
  id: number,
): Promise<WorkScheduleDto> {
  const response = await apiClient.get<WorkScheduleDto>(
    `/hr/work-schedules/${id}`,
  );
  return response.data;
}

export async function createWorkSchedule(
  dto: CreateWorkScheduleDto,
): Promise<ApiResult<WorkScheduleDto>> {
  const { data } = await apiClient.post<ApiResult<WorkScheduleDto>>(
    "/hr/work-schedules",
    dto,
  );
  return data;
}

export async function updateWorkSchedule(
  id: number,
  dto: UpdateWorkScheduleDto,
): Promise<ApiResult<WorkScheduleDto>> {
  const { data } = await apiClient.put<ApiResult<WorkScheduleDto>>(
    `/hr/work-schedules/${id}`,
    dto,
  );
  return data;
}

export async function deleteWorkSchedule(
  id: number,
): Promise<ApiResult<null>> {
  const { data } = await apiClient.delete<ApiResult<null>>(
    `/hr/work-schedules/${id}`,
  );
  return data;
}

export async function getEmployeesByWorkSchedule(
  scheduleId: number,
): Promise<EmployeeListDto[]> {
  const response = await apiClient.get<EmployeeListDto[]>(
    `/hr/work-schedules/${scheduleId}/employees`,
  );
  return response.data;
}
