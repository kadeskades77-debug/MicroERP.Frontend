import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { apiSuccess } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import { periodComparisonKeys } from "../periodComparisonQueryKeys";
import { EvaluationReportPeriod } from "../types/employeeEvaluation.types";
import type { PeriodComparisonDto } from "../types/overviewPeriodComparison.types";
import { useOverviewPeriodComparison } from "./useOverviewPeriodComparison";

const PERIOD_COMPARISON =
  "*/employee-evaluations/reports/period-comparison";

const comparisonDto: PeriodComparisonDto = {
  currentPeriod: { label: "January 2026", startDate: "2026-01-01" },
  previousPeriod: { label: "December 2025", startDate: "2025-12-01" },
  templates: [
    {
      templateId: 3,
      templateName: "Standard Evaluation",
      templateIsDeleted: false,
      currentPeriod: { average: 85.5, count: 10 },
      previousPeriod: { average: 80.25, count: 8 },
      comparison: { deltaPoints: 5.25, deltaPercent: 6.54 },
    },
  ],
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
  const query = useOverviewPeriodComparison(filter, { enabled });
  const state = query.isError
    ? "error"
    : query.isSuccess
      ? "success"
      : "loading";
  return (
    <>
      <span data-testid="state">{state}</span>
      <span data-testid="fetch">{query.fetchStatus}</span>
      <span data-testid="templates">
        {query.data?.data?.templates.length ?? "none"}
      </span>
      <span data-testid="previous">
        {query.data?.data?.previousPeriod?.label ?? "none"}
      </span>
      <span data-testid="message">
        {query.error instanceof Error ? query.error.message : ""}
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

describe("useOverviewPeriodComparison (PC query layer)", () => {
  it("serializes the filter as query params and returns the DTO", async () => {
    let captured: URLSearchParams | null = null;
    server.use(
      http.get(PERIOD_COMPARISON, ({ request }) => {
        captured = new URL(request.url).searchParams;
        return HttpResponse.json(apiSuccess(comparisonDto));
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
    expect(screen.getByTestId("templates")).toHaveTextContent("1");
    expect(screen.getByTestId("previous")).toHaveTextContent(
      "December 2025",
    );
  });

  it("does not retry failed requests (retry: false)", async () => {
    let calls = 0;
    server.use(
      http.get(PERIOD_COMPARISON, () => {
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

  it("surfaces a success:false body as an error (ensureSuccess)", async () => {
    let calls = 0;
    server.use(
      http.get(PERIOD_COMPARISON, () => {
        calls += 1;
        return HttpResponse.json({
          success: false,
          message:
            "No evaluation period exists for the requested scope. Only closed evaluation periods are available for reports.",
          data: null,
        });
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
    expect(screen.getByTestId("message")).toHaveTextContent(
      "No evaluation period exists for the requested scope.",
    );
    expect(calls).toBe(1);
  });

  it("stays idle when disabled", async () => {
    let calls = 0;
    server.use(
      http.get(PERIOD_COMPARISON, () => {
        calls += 1;
        return HttpResponse.json(apiSuccess(comparisonDto));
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
      periodComparisonKeys.periodComparison(filter),
    ).toEqual([
      "employeeEvaluationReports",
      "periodComparison",
      filter,
    ]);
  });
});
