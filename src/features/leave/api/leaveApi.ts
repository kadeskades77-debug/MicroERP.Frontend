import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  LeaveBalanceReportFilterDto,
  LeaveBalanceSummaryDto,
  LeaveReportFilterDto,
  LeaveSummaryDto,
} from "../types/leave.types";

export async function getLeaveSummary(
  filter: LeaveReportFilterDto,
): Promise<ApiResult<LeaveSummaryDto>> {
  const { data } = await apiClient.get<ApiResult<LeaveSummaryDto>>(
    "/leave-reports/summary",
    { params: filter },
  );
  return data;
}

export async function getLeaveBalanceSummary(
  filter: LeaveBalanceReportFilterDto,
): Promise<ApiResult<LeaveBalanceSummaryDto>> {
  const { data } = await apiClient.get<ApiResult<LeaveBalanceSummaryDto>>(
    "/leave-balance-reports/summary",
    { params: filter },
  );
  return data;
}
