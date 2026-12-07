import { apiClient } from "../../../../services/api/apiClient";
import type { ApiResult } from "../../../../services/api/types";
import {
  normalizeCalculationType,
  normalizeSalaryComponentType,
} from "../../utils/payrollEnums";
import type {
  CreateSalaryComponentDto,
  SalaryComponentDto,
  UpdateSalaryComponentDto,
} from "../types/salaryComponent.types";

type SalaryComponentWire = Omit<
  SalaryComponentDto,
  "type" | "calculationType"
> & {
  type: SalaryComponentDto["type"] | string;
  calculationType: SalaryComponentDto["calculationType"] | string;
};

function mapSalaryComponent(wire: SalaryComponentWire): SalaryComponentDto {
  return {
    ...wire,
    type: normalizeSalaryComponentType(wire.type),
    calculationType: normalizeCalculationType(wire.calculationType),
  };
}

export async function getSalaryComponents(): Promise<
  ApiResult<SalaryComponentDto[]>
> {
  const { data } = await apiClient.get<ApiResult<SalaryComponentWire[]>>(
    "/SalaryComponents",
  );
  return {
    ...data,
    data: data.data ? data.data.map(mapSalaryComponent) : null,
  };
}

export async function getSalaryComponent(
  id: number,
): Promise<ApiResult<SalaryComponentDto>> {
  const { data } = await apiClient.get<ApiResult<SalaryComponentWire>>(
    `/SalaryComponents/${id}`,
  );
  return {
    ...data,
    data: data.data ? mapSalaryComponent(data.data) : null,
  };
}

export async function createSalaryComponent(
  request: CreateSalaryComponentDto,
): Promise<ApiResult<SalaryComponentDto>> {
  const response = await apiClient.post<ApiResult<SalaryComponentWire>>(
    "/SalaryComponents",
    request,
  );
  return {
    ...response.data,
    data: response.data.data ? mapSalaryComponent(response.data.data) : null,
  };
}

export async function updateSalaryComponent(
  id: number,
  request: UpdateSalaryComponentDto,
): Promise<ApiResult<SalaryComponentDto>> {
  const response = await apiClient.put<ApiResult<SalaryComponentWire>>(
    `/SalaryComponents/${id}`,
    request,
  );
  return {
    ...response.data,
    data: response.data.data ? mapSalaryComponent(response.data.data) : null,
  };
}

export async function deleteSalaryComponent(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/SalaryComponents/${id}`,
  );
  return response.data;
}
