import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import { normalizeFinalRate } from "./employeeEvaluationApi";
import type { FinalRate } from "../types/employeeEvaluation.types";
import type {
  OverviewTrendFilterDto,
  TrendPointDto,
} from "../types/overviewTrend.types";

// =========================================================
// Trend Report API (Trend-owned; reuses the shared apiClient
// without modifying it). Backend serializes enums as strings
// (JsonStringEnumConverter), so finalRate arrives as a string
// and is normalized — except null, which is preserved as-is
// (P5 Option A zero-data cell: finalRate null, never coerced).
// Business failures arrive as HTTP 200 with success:false and
// are thrown so TanStack Query surfaces them as errors.
// =========================================================

type TrendPointWireDto = Omit<TrendPointDto, "finalRate"> & {
  finalRate: FinalRate | string | null;
};

function normalizeTrendPoint(dto: TrendPointWireDto): TrendPointDto {
  return {
    ...dto,
    finalRate:
      dto.finalRate === null || dto.finalRate === undefined
        ? null
        : normalizeFinalRate(dto.finalRate),
  };
}

function ensureSuccess<T>(result: ApiResult<T>): ApiResult<T> {
  if (!result.success) {
    throw new Error((result.message || "").trim());
  }

  return result;
}

export async function getOverviewTrend(
  filter: OverviewTrendFilterDto,
): Promise<ApiResult<TrendPointDto[]>> {
  const { data } = await apiClient.get<ApiResult<TrendPointWireDto[]>>(
    "/employee-evaluations/reports/trend",
    { params: filter },
  );

  const result = ensureSuccess(data);

  return result.data
    ? { ...result, data: result.data.map(normalizeTrendPoint) }
    : (result as unknown as ApiResult<TrendPointDto[]>);
}
