import { useEmployeeDocumentsDashboard } from "../../employee-documents/hooks/useEmployeeDocumentsDashboard";
import type { DashboardDocumentsSection } from "../types/dashboard.types";
import { toDashboardQueryState } from "../utils/toDashboardQueryState";

export function useDashboardDocuments(
  enabled: boolean,
): DashboardDocumentsSection {
  const query = useEmployeeDocumentsDashboard({ enabled });
  const data = query.data?.data ?? null;

  return toDashboardQueryState(
    query,
    data,
    !query.isLoading && !query.isError && data === null,
  );
}
