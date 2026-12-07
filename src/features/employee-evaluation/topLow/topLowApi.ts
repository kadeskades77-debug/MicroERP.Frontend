import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  TopLowFilterParams,
  TopLowRankingItem,
  TopLowRankingParams,
} from "./types";

type QueryRecord = Record<string, number | string>;

function buildBaseParams(params: TopLowFilterParams): QueryRecord {
  const query: QueryRecord = {
    period: params.period,
    year: params.year,
    count: params.count,
  };
  if (params.month !== undefined) query.month = params.month;
  if (params.quarter !== undefined) query.quarter = params.quarter;
  if (params.halfYear !== undefined) query.halfYear = params.halfYear;
  if (params.departmentId !== undefined) {
    query.departmentId = params.departmentId;
  }
  return query;
}

// =========================================================
// Ranking list
// =========================================================

export async function getTopLowRanking(
  params: TopLowRankingParams,
): Promise<ApiResult<TopLowRankingItem[]>> {
  const query: QueryRecord = {
    ...buildBaseParams(params),
    type: params.type,
  };
  const response = await apiClient.get<ApiResult<TopLowRankingItem[]>>(
    "/employee-evaluations/top-low/ranking",
    { params: query },
  );
  return response.data;
}

// =========================================================
// Excel exports (blob)
// =========================================================

export async function getTopLowSingleExcel(
  params: TopLowRankingParams,
  lang: "en" | "ar",
): Promise<Blob> {
  const query: QueryRecord = {
    ...buildBaseParams(params),
    type: params.type,
    lang,
  };
  const response = await apiClient.get(
    "/employee-evaluations/top-low/export/excel",
    {
      params: query,
      responseType: "blob",
    },
  );
  return response.data;
}

export async function getTopLowCombinedExcel(
  params: TopLowFilterParams,
  lang: "en" | "ar",
): Promise<Blob> {
  const query: QueryRecord = {
    ...buildBaseParams(params),
    lang,
  };
  const response = await apiClient.get(
    "/employee-evaluations/top-low/export/excel/combined",
    {
      params: query,
      responseType: "blob",
    },
  );
  return response.data;
}

