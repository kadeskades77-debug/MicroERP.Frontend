import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import { normalizeFinalRate } from "./employeeEvaluationApi";
import type {
  OverviewDepartmentSummaryFilterDto,
  OverviewDepartmentSummaryRowDto,
  OverviewDepartmentSummaryRowWireDto,
} from "../types/overviewDepartmentSummary.types";

// =========================================================
// Department Summary (DP) — GET /employee-evaluations/
// reports/department-summary (verified F-DP.1 route).
// Always HTTP 200 with the Result<T> envelope; business
// failures (closed-scope guard, validation) arrive as
// success:false and are thrown here so they surface as
// query errors — same ensureSuccess behavior as the shared
// report API (local copy: that helper is not exported and
// shared files stay untouched under the DP scope lock).
// =========================================================

function ensureSuccess<T>(result: ApiResult<T>): ApiResult<T> {
  if (!result.success) {
    throw new Error((result.message || "").trim());
  }

  return result;
}

// Null finalRate stays null — only a present wire value is
// normalized (never coerced to a default rate; P5 Option A:
// a zero-evaluation department has null metrics, not 0).
function normalizeDepartmentSummaryRow(
  dto: OverviewDepartmentSummaryRowWireDto,
): OverviewDepartmentSummaryRowDto {
  return {
    ...dto,
    finalRate:
      dto.finalRate === null || dto.finalRate === undefined
        ? null
        : normalizeFinalRate(dto.finalRate),
  };
}

export async function getDepartmentSummary(
  filter: OverviewDepartmentSummaryFilterDto,
): Promise<ApiResult<OverviewDepartmentSummaryRowDto[]>> {
  const { data } = await apiClient.get<
    ApiResult<OverviewDepartmentSummaryRowWireDto[]>
  >("/employee-evaluations/reports/department-summary", {
    params: filter,
  });

  const ensured = ensureSuccess(data);

  return ensured.data
    ? { ...ensured, data: ensured.data.map(normalizeDepartmentSummaryRow) }
    : (ensured as unknown as ApiResult<OverviewDepartmentSummaryRowDto[]>);
}
