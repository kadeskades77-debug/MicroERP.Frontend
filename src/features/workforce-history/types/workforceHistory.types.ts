import type { ApiResult } from "../../../services/api/types";

export interface WorkforceHistoryItem {
  id: number;
  year: number;
  month: number;
  employeeCount: number;
  isActive: boolean;
}

export type WorkforceHistoryResponse = ApiResult<WorkforceHistoryItem[]>;
