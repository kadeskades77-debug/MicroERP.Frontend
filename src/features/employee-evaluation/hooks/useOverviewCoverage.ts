import { useQuery } from "@tanstack/react-query";

import { getOverviewCoverage } from "../api/employeeEvaluationReportsApi";
import { employeeEvaluationReportKeys } from "../report-query-keys";
import type { OverviewCoverageFilterDto } from "../types/overviewCoverage.types";

export function useOverviewCoverage(
  filter: OverviewCoverageFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: employeeEvaluationReportKeys.overviewCoverage(filter),
    queryFn: () => getOverviewCoverage(filter),
    enabled: options?.enabled,
    retry: false,
  });
}
