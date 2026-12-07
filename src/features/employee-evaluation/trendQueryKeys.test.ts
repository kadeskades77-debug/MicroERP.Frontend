import { describe, expect, it } from "vitest";

import { employeeEvaluationReportKeys } from "./report-query-keys";
import { overviewTrendKeys } from "./trendQueryKeys";
import { EvaluationReportPeriod } from "./types/employeeEvaluation.types";
import type { OverviewTrendFilterDto } from "./types/overviewTrend.types";

const filter: OverviewTrendFilterDto = {
  year: 2026,
  period: EvaluationReportPeriod.Quarterly,
  quarter: 2,
};

describe("overviewTrendKeys (Trend query keys)", () => {
  it("composes on the shared query-key root without redefining it", () => {
    expect(overviewTrendKeys.all).toBe(
      employeeEvaluationReportKeys.all,
    );
    expect(overviewTrendKeys.all).toEqual([
      "employeeEvaluationReports",
    ]);
  });

  it("builds a stable, filter-sensitive key under the shared root", () => {
    expect(overviewTrendKeys.trend(filter)).toEqual([
      "employeeEvaluationReports",
      "overviewTrend",
      filter,
    ]);

    expect(overviewTrendKeys.trend(filter)).toEqual(
      overviewTrendKeys.trend(filter),
    );

    expect(
      overviewTrendKeys.trend({
        ...filter,
        quarter: 3,
      }),
    ).not.toEqual(overviewTrendKeys.trend(filter));
  });
});
