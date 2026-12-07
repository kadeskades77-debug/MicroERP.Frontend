import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  PeriodComparisonDto,
  PeriodComparisonFilterDto,
} from "../types/overviewPeriodComparison.types";

// =========================================================
// Period Comparison (PC) — GET
// /employee-evaluations/reports/period-comparison
// (verified F-PC.1 route). Always HTTP 200 with the Result<T>
// envelope; business failures (closed-scope guard, validation)
// arrive as success:false and are thrown here so they surface
// as query errors — same ensureSuccess behavior as the shared
// report API and the DP api (local copy: that helper is not
// exported and shared files stay untouched under the PC scope
// lock).
// =========================================================

function ensureSuccess<T>(result: ApiResult<T>): ApiResult<T> {
  if (!result.success) {
    throw new Error((result.message || "").trim());
  }

  return result;
}

export async function getPeriodComparison(
  filter: PeriodComparisonFilterDto,
): Promise<ApiResult<PeriodComparisonDto>> {
  const { data } = await apiClient.get<
    ApiResult<PeriodComparisonDto>
  >("/employee-evaluations/reports/period-comparison", {
    params: filter,
  });

  return ensureSuccess(data);
}
