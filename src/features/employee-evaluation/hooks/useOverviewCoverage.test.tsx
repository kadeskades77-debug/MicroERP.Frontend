import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import { employeeEvaluationReportKeys } from "../report-query-keys";
import { EvaluationReportPeriod } from "../types/employeeEvaluation.types";
import type { OverviewCoverageDto } from "../types/overviewCoverage.types";
import { useOverviewCoverage } from "./useOverviewCoverage";

const COVERAGE =
  "*/employee-evaluations/reports/overview/coverage";

const coverageDto: OverviewCoverageDto = {
  eligibleEmployees: 12,
  closedPeriodsInScope: 2,
  opportunities: 24,
  coveredOpportunities: 18,
  completionRate: 75,
  uniqueEmployeesEvaluated: 10,
};

const filter = {
  year: 2026,
  period: EvaluationReportPeriod.Monthly,
  month: 1,
};

function Probe({
  enabled,
}: {
  enabled?: boolean;
}) {
  const query = useOverviewCoverage(filter, { enabled });
  const state = query.isError
    ? "error"
    : query.isSuccess
      ? "success"
      : "loading";
  return (
    <>
      <span data-testid="state">{state}</span>
      <span data-testid="fetch">{query.fetchStatus}</span>
      <span data-testid="rate">
        {query.data?.data?.completionRate ?? "none"}
      </span>
    </>
  );
}

async function renderProbe(enabled?: boolean) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        retryDelay: 0,
        refetchOnWindowFocus: false,
        gcTime: 0,
      },
    },
  });
  return renderWithProviders(<Probe enabled={enabled} />, {
    queryClient,
  });
}

describe("useOverviewCoverage (P1 query layer)", () => {
  it("serializes the filter as query params and returns the DTO", async () => {
    let captured: URLSearchParams | null = null;
    server.use(
      http.get(COVERAGE, ({ request }) => {
        captured = new URL(request.url).searchParams;
        return HttpResponse.json({
          success: true,
          message: "",
          data: coverageDto,
        });
      }),
    );

    await renderProbe();

    await waitFor(
      () =>
        expect(screen.getByTestId("state")).toHaveTextContent(
          "success",
        ),
      { timeout: 5000 },
    );
    expect(captured).not.toBeNull();
    expect(captured!.get("year")).toBe("2026");
    expect(captured!.get("period")).toBe("1");
    expect(captured!.get("month")).toBe("1");
    expect(screen.getByTestId("rate")).toHaveTextContent("75");
  });

  it("does not retry failed requests (retry: false)", async () => {
    let calls = 0;
    server.use(
      http.get(COVERAGE, () => {
        calls += 1;
        return HttpResponse.json(
          { success: false, message: "boom", data: null },
          { status: 500 },
        );
      }),
    );

    await renderProbe();

    await waitFor(
      () =>
        expect(screen.getByTestId("state")).toHaveTextContent(
          "error",
        ),
      { timeout: 5000 },
    );
    expect(calls).toBe(1);
  });

  it("stays idle when disabled", async () => {
    let calls = 0;
    server.use(
      http.get(COVERAGE, () => {
        calls += 1;
        return HttpResponse.json({
          success: true,
          message: "",
          data: coverageDto,
        });
      }),
    );

    await renderProbe(false);

    expect(screen.getByTestId("state")).toHaveTextContent(
      "loading",
    );
    await waitFor(() =>
      expect(screen.getByTestId("fetch")).toHaveTextContent(
        "idle",
      ),
    );
    await waitFor(() => expect(calls).toBe(0));
  });

  it("builds a stable query key from the filter", () => {
    expect(
      employeeEvaluationReportKeys.overviewCoverage(filter),
    ).toEqual([
      "employeeEvaluationReports",
      "overviewCoverage",
      filter,
    ]);
  });
});
