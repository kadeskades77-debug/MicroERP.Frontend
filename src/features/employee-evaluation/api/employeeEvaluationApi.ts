import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  EmployeeEvaluationRankingDto,
  EmployeeEvaluationStatisticsDto,
  EvaluationRankingFilterDto,
} from "../types/employeeEvaluation.types";

export async function getEmployeeEvaluationStatistics(
  year: number,
  month: number,
): Promise<ApiResult<EmployeeEvaluationStatisticsDto>> {
  const { data } = await apiClient.get<ApiResult<EmployeeEvaluationStatisticsDto>>(
    "/employee-evaluations/statistics",
    { params: { year, month } },
  );
  return data;
}

export async function getEmployeeEvaluationRanking(
  filter: EvaluationRankingFilterDto,
): Promise<ApiResult<EmployeeEvaluationRankingDto[]>> {
  const { data } = await apiClient.get<ApiResult<EmployeeEvaluationRankingDto[]>>(
    "/employee-evaluations/ranking",
    { params: filter },
  );
  return data;
}
