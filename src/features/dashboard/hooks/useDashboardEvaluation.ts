import { isAxiosError } from "axios";

import { useEmployeeEvaluationRanking } from "../../employee-evaluation/hooks/useEmployeeEvaluationRanking";
import { useEmployeeEvaluationStatistics } from "../../employee-evaluation/hooks/useEmployeeEvaluationStatistics";
import { EvaluationRankingType } from "../../employee-evaluation/types/employeeEvaluation.types";
import { useLatestClosedEvaluationPeriod } from "../../evaluation-period/hooks/useLatestClosedEvaluationPeriod";
import type { EvaluationPeriodDto } from "../../evaluation-period/types/evaluationPeriod.types";
import type {
  DashboardEvaluationSection,
  DashboardQueryState,
} from "../types/dashboard.types";
import { toDashboardQueryState } from "../utils/toDashboardQueryState";

const RANKING_COUNT = 5;

interface EvaluationPeriodScope {
  year: number;
  month: number;
}

function derivePeriodScope(
  period: EvaluationPeriodDto | null,
): EvaluationPeriodScope | null {
  if (!period) return null;

  const source = period.startDate || period.endDate;
  if (!source) return null;

  const [datePart] = source.split("T");
  const [year, month] = datePart.split("-").map(Number);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return null;
  if (month < 1 || month > 12) return null;

  return { year, month };
}

function isNotFoundError(error: Error | null): boolean {
  return (
    isAxiosError(error) && error.response?.status === 404
  );
}

export function useDashboardEvaluation(
  enabled: boolean,
): DashboardEvaluationSection {
  const periodQuery = useLatestClosedEvaluationPeriod({ enabled });
  const rawPeriod = periodQuery.data?.data ?? null;
  const scope = derivePeriodScope(rawPeriod);

  const periodLoading = periodQuery.isLoading;
  const periodNotFound = isNotFoundError(periodQuery.error);

  const periodState: DashboardQueryState<EvaluationPeriodDto | null> =
    periodNotFound
      ? {
          data: null,
          isLoading: false,
          isError: false,
          error: null,
          isEmpty: true,
        }
      : toDashboardQueryState(
          periodQuery,
          scope ? rawPeriod : null,
          !periodLoading &&
            !periodQuery.isError &&
            (rawPeriod === null || scope === null),
        );

  const hasScope = scope !== null;
  const year = scope?.year ?? 0;
  const month = scope?.month ?? 0;
  const statisticsEnabled = enabled && hasScope;
  const rankingEnabled = enabled && hasScope;

  const statistics = useEmployeeEvaluationStatistics(year, month, {
    enabled: statisticsEnabled,
  });
  const topRanking = useEmployeeEvaluationRanking(
    {
      type: EvaluationRankingType.Top,
      year,
      month,
      rankingCount: RANKING_COUNT,
      groupByDepartment: false,
    },
    { enabled: rankingEnabled },
  );
  const lowRanking = useEmployeeEvaluationRanking(
    {
      type: EvaluationRankingType.Low,
      year,
      month,
      rankingCount: RANKING_COUNT,
      groupByDepartment: false,
    },
    { enabled: rankingEnabled },
  );

  const statisticsData = statistics.data?.data ?? null;
  const topRankingData = topRanking.data?.data ?? [];
  const lowRankingData = lowRanking.data?.data ?? [];

  return {
    period: periodState,
    statistics: toDashboardQueryState(
      statistics,
      statisticsData,
      !statistics.isLoading && !statistics.isError && statisticsData === null,
    ),
    topRanking: toDashboardQueryState(
      topRanking,
      topRankingData,
      !topRanking.isLoading && !topRanking.isError && topRankingData.length === 0,
    ),
    lowRanking: toDashboardQueryState(
      lowRanking,
      lowRankingData,
      !lowRanking.isLoading &&
        !lowRanking.isError &&
        lowRankingData.length === 0,
    ),
  };
}
