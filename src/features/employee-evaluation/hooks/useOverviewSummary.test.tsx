import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { apiSuccess } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import { employeeEvaluationReportKeys } from "../report-query-keys";
import { EvaluationReportPeriod } from "../types/employeeEvaluation.types";
import type { OverviewSummaryDto } from "../types/overviewSummary.types";
import { useOverviewSummary } from "./useOverviewSummary";

const SUMMARY =
  "*/employee-evaluations/reports/overview/summary";

const summaryDto: OverviewSummaryDto = {
  templateAverages: [
    {
      templateId: 3,
      templateName: "Standard Evaluation",
      averageScore: 84.37,
    },
    { templateId: 7, templateName: null, averageScore: 91 },
  ],
  totalEvaluations: 42,
  evaluatedEmployees: 30,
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
  const query = useOverviewSummary(filter, { enabled });
  const state = query.isError
    ? "error"
    : query.isSuccess
      ? "success"
      : "loading";
  return (
    <>
      <span data-testid="state">{state}</span>
      <span data-testid="fetch">{query.fetchStatus}</span>
      <span data-testid="total">
        {query.data?.data?.totalEvaluations ?? "none"}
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

describe("useOverviewSummary (P1 query layer)", () => {
  it("serializes the filter as query params and returns the DTO", async () => {
    let captured: URLSearchParams | null = null;
    server.use(
      http.get(SUMMARY, ({ request }) => {
        captured = new URL(request.url).searchParams;
        return HttpResponse.json(apiSuccess(summaryDto));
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
    expect(screen.getByTestId("total")).toHaveTextContent("42");
  });

  it("does not retry failed requests (retry: false)", async () => {
    let calls = 0;
    server.use(
      http.get(SUMMARY, () => {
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
      http.get(SUMMARY, () => {
        calls += 1;
        return HttpResponse.json({
          success: false,
          message: "No evaluation period exists for the requested scope.",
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
      http.get(SUMMARY, () => {
        calls += 1;
        return HttpResponse.json(apiSuccess(summaryDto));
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
      employeeEvaluationReportKeys.overviewSummary(filter),
    ).toEqual([
      "employeeEvaluationReports",
      "overviewSummary",
      filter,
    ]);
  });
});
