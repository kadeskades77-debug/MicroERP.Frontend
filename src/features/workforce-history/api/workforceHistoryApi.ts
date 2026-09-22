import { apiClient } from "../../../services/api/apiClient";
import type { WorkforceHistoryResponse } from "../types/workforceHistory.types";

export async function getWorkforceHistory(): Promise<WorkforceHistoryResponse> {
  const response = await apiClient.get<WorkforceHistoryResponse>(
    "/WorkforceHistory",
  );
  return response.data;
}
