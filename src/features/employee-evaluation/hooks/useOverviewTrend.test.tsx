import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import { overviewTrendKeys } from "../trendQueryKeys";
import { EvaluationReportPeriod } from "../types/employeeEvaluation.types";
import type { OverviewTrendFilterDto, TrendPointDto } from "../types/overviewTrend.types";
import { useOverviewTrend } from "./useOverviewTrend";

const TREND = "*/employee-evaluations/reports/trend";

const points: TrendPointDto[] = [
  {
    year: 2026,
    month: 3,
    periodLabel: "March 2026",
    templateId: 1,
    templateName: "Standard",
    templateIsDeleted: false,
    averageScore: 72.5,
    evaluatedCount: 4,
    finalRate: 2,
  },
  {
    year: 2026,
    month: 4,
    periodLabel: "April 2026",
    templateId: 1,
    templateName: "Standard",
    templateIsDeleted: false,
    averageScore: null,
    evaluatedCount: 0,
    finalRate: null,
  },
];

const filter: OverviewTrendFilterDto = {
  year: 2026,
  period: EvaluationReportPeriod.Monthly,
  month: 3,
};

function Probe({ enabled }: { enabled?: boolean }) {
  const query = useOverviewTrend(filter, { enabled });
  const state = query.isError
    ? "error"
    : query.isSuccess
      ? "success"
      : "loading";
  return (
    <>
      <span data-testid="state">{state}</span>
      <span data-testid="fetch">{query.fetchStatus}</span>
      <span data-testid="points">
        {query.data?.data?.length ?? "none"}
      </span>
      <span data-testid="null-cell">
        {query.data?.data?.[1]?.averageScore ?? "none"}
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

describe("useOverviewTrend (Trend query layer)", () => {
  it("serializes the filter as query params and returns the DTO list", async () => {
    let captured: URLSearchParams | null = null;
    server.use(
      http.get(TREND, ({ request }) => {
        captured = new URL(request.url).searchParams;
        return HttpResponse.json({
          success: true,
          message: "",
          data: points,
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
    expect(captured!.get("month")).toBe("3");
    expect(captured!.get("templateId")).toBeNull();
    expect(screen.getByTestId("points")).toHaveTextContent("2");
    expect(screen.getByTestId("null-cell")).toHaveTextContent(
      "none",
    );
  });

  it("stores the response under the Trend-owned query key", async () => {
    server.use(
      http.get(TREND, () =>
        HttpResponse.json({
          success: true,
          message: "",
          data: points,
        }),
      ),
    );

    const { queryClient } = await renderProbe();

    await waitFor(
      () =>
        expect(screen.getByTestId("state")).toHaveTextContent(
          "success",
        ),
      { timeout: 5000 },
    );

    const cached = queryClient.getQueryData<{
      data: TrendPointDto[] | null;
    }>(overviewTrendKeys.trend(filter));

    expect(cached?.data).toHaveLength(2);
    expect(cached?.data?.[1].averageScore).toBeNull();
    expect(cached?.data?.[1].evaluatedCount).toBe(0);
  });

  it("does not retry failed requests (retry: false)", async () => {
    let calls = 0;
    server.use(
      http.get(TREND, () => {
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
      http.get(TREND, () => {
        calls += 1;
        return HttpResponse.json({
          success: true,
          message: "",
          data: points,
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
});
