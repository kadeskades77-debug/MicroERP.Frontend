import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { apiSuccess } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import { employeeEvaluationReportKeys } from "../report-query-keys";
import type { OverviewTopLowQueryFilter } from "../types/overviewTopLow.types";
import {
  EvaluationRankingType,
  EvaluationReportPeriod,
} from "../types/employeeEvaluation.types";
import type { TopLowRankingItem } from "../topLow/types";
import { useOverviewTopLow } from "./useOverviewTopLow";

const TOP_LOW = "*/employee-evaluations/top-low/ranking";

const rankingItems: TopLowRankingItem[] = [
  {
    employeeId: 1,
    employeeName: "Alice Ahmed",
    departmentId: 10,
    departmentName: "Engineering",
    departmentNameAr: "الهندسة",
    score: 95.5,
    rank: 1,
    type: "Top",
  },
  {
    employeeId: 2,
    employeeName: "Bob Sami",
    departmentId: 11,
    departmentName: "Sales",
    departmentNameAr: "المبيعات",
    score: 62.25,
    rank: 2,
    type: "Top",
  },
];

const filter: OverviewTopLowQueryFilter = {
  year: 2026,
  period: EvaluationReportPeriod.Monthly,
  month: 1,
  count: 5,
  type: EvaluationRankingType.Top,
};

function Probe({
  enabled,
}: {
  enabled?: boolean;
}) {
  const query = useOverviewTopLow(filter, { enabled });
  const state = query.isError
    ? "error"
    : query.isSuccess
      ? "success"
      : "loading";
  return (
    <>
      <span data-testid="state">{state}</span>
      <span data-testid="fetch">{query.fetchStatus}</span>
      <span data-testid="rows">
        {query.data?.data?.length ?? "none"}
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

describe("useOverviewTopLow (Group 5 query layer)", () => {
  it("serializes the filter as query params and returns the ranking rows", async () => {
    let captured: URLSearchParams | null = null;
    server.use(
      http.get(TOP_LOW, ({ request }) => {
        captured = new URL(request.url).searchParams;
        return HttpResponse.json(apiSuccess(rankingItems));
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
    expect(captured!.get("count")).toBe("5");
    expect(captured!.get("type")).toBe("1");
    expect(screen.getByTestId("rows")).toHaveTextContent("2");
  });

  it("does not retry failed requests (retry: false)", async () => {
    let calls = 0;
    server.use(
      http.get(TOP_LOW, () => {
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

  it("surfaces a success:false body as an error (local unwrap)", async () => {
    let calls = 0;
    server.use(
      http.get(TOP_LOW, () => {
        calls += 1;
        return HttpResponse.json({
          success: false,
          message: "Ranking count must be between 1 and 20.",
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
      "Ranking count must be between 1 and 20.",
    );
    expect(calls).toBe(1);
  });

  it("stays idle when disabled", async () => {
    let calls = 0;
    server.use(
      http.get(TOP_LOW, () => {
        calls += 1;
        return HttpResponse.json(apiSuccess(rankingItems));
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

  it("resolves a successful empty ranking as [] (not an error)", async () => {
    server.use(
      http.get(TOP_LOW, () =>
        HttpResponse.json(apiSuccess([])),
      ),
    );

    await renderProbe();

    await waitFor(
      () =>
        expect(screen.getByTestId("state")).toHaveTextContent(
          "success",
        ),
      { timeout: 5000 },
    );
    expect(screen.getByTestId("rows")).toHaveTextContent("0");
  });

  it("builds a stable query key from the filter", () => {
    expect(
      employeeEvaluationReportKeys.overviewTopLow(filter),
    ).toEqual([
      "employeeEvaluationReports",
      "overviewTopLow",
      filter,
    ]);
  });
});
