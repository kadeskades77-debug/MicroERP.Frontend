import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  PayrollPeriodDto,
  PayrollStatisticsDto,
  PayrollStatisticsFilterDto,
  PayrollSummaryDto,
  PayrollSummaryFilterDto,
  PayrollTrendDto,
  PayrollTrendFilterDto,
} from "../types/payroll.types";

export async function getPayrollPeriods(): Promise<ApiResult<PayrollPeriodDto[]>> {
  const { data } = await apiClient.get<ApiResult<PayrollPeriodDto[]>>(
    "/payroll-queries/periods",
  );
  return data;
}

export async function getPayrollSummary(
  filter: PayrollSummaryFilterDto,
): Promise<ApiResult<PayrollSummaryDto[]>> {
  const { data } = await apiClient.get<ApiResult<PayrollSummaryDto[]>>(
    "/payroll-reports/summary",
    { params: filter },
  );
  return data;
}

export async function getPayrollStatistics(
  filter: PayrollStatisticsFilterDto,
): Promise<ApiResult<PayrollStatisticsDto>> {
  const { data } = await apiClient.get<ApiResult<PayrollStatisticsDto>>(
    "/payroll-reports/statistics",
    { params: filter },
  );
  return data;
}

export async function getPayrollTrend(
  filter: PayrollTrendFilterDto,
): Promise<ApiResult<PayrollTrendDto[]>> {
  const { data } = await apiClient.get<ApiResult<PayrollTrendDto[]>>(
    "/payroll-reports/trend",
    { params: filter },
  );
  return data;
}
