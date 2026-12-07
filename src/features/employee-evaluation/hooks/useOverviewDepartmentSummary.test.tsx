import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { apiSuccess } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import { departmentSummaryKeys } from "../departmentSummaryQueryKeys";
import { EvaluationReportPeriod } from "../types/employeeEvaluation.types";
import { useOverviewDepartmentSummary } from "./useOverviewDepartmentSummary";

const DEPARTMENT_SUMMARY =
  "*/employee-evaluations/reports/department-summary";

// Wire format: the backend serializes FinalRate as the enum name
// (JsonStringEnumConverter). Includes a P5 Option A zero-evaluation
// department (templateId 0, count 0, null metrics — never 0).
const wireRows = [
  {
    departmentId: 1,
    departmentName: "Engineering",
    templateId: 3,
    evaluatedCount: 12,
    averageScore: 84.37,
    finalRate: "VeryGood",
  },
  {
    departmentId: 2,
    departmentName: "Sales",
    templateId: 0,
    evaluatedCount: 0,
    averageScore: null,
    finalRate: null,
  },
];

const filter = {
  year: 2026,
  period: EvaluationReportPeriod.Monthly,
  month: 1,
};

function Probe({ enabled }: { enabled?: boolean }) {
  const query = useOverviewDepartmentSummary(filter, { enabled });
  const state = query.isError
    ? "error"
    : query.isSuccess
      ? "success"
      : "loading";
  const rows = query.data?.data;
  return (
    <>
      <span data-testid="state">{state}</span>
      <span data-testid="fetch">{query.fetchStatus}</span>
      <span data-testid="rows">
        {rows == null
          ? "none"
          : JSON.stringify(
              rows.map((r) => [
                r.departmentId,
                r.departmentName,
                r.templateId,
                r.evaluatedCount,
                r.averageScore,
                r.finalRate,
              ]),
            )}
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

describe("useOverviewDepartmentSummary (DP query layer)", () => {
  it("serializes the filter as query params without departmentId or templateId and maps the rows", async () => {
    let captured: URLSearchParams | null = null;
    server.use(
      http.get(DEPARTMENT_SUMMARY, ({ request }) => {
        captured = new URL(request.url).searchParams;
        return HttpResponse.json(apiSuccess(wireRows));
      }),
    );

    await renderProbe();

    await waitFor(
      () =>
        expect(screen.getByTestId("state")).toHaveTextContent("success"),
      { timeout: 5000 },
    );
    expect(captured).not.toBeNull();
    expect(captured!.get("year")).toBe("2026");
    expect(captured!.get("period")).toBe("1");
    expect(captured!.get("month")).toBe("1");
    expect(captured!.get("quarter")).toBeNull();
    expect(captured!.get("halfYear")).toBeNull();
    expect(captured!.get("departmentId")).toBeNull();
    expect(captured!.get("templateId")).toBeNull();

    // Wire enum name normalized to the numeric FinalRate; the
    // zero-evaluation row keeps null metrics (never 0).
    expect(screen.getByTestId("rows")).toHaveTextContent(
      '[1,"Engineering",3,12,84.37,3]',
    );
    expect(screen.getByTestId("rows")).toHaveTextContent(
      '[2,"Sales",0,0,null,null]',
    );
  });

  it("resolves a successful empty array as success data (P5 no-data, not an error)", async () => {
    server.use(
      http.get(DEPARTMENT_SUMMARY, () =>
        HttpResponse.json(apiSuccess([])),
      ),
    );

    await renderProbe();

    await waitFor(
      () =>
        expect(screen.getByTestId("state")).toHaveTextContent("success"),
      { timeout: 5000 },
    );
    expect(screen.getByTestId("rows")).toHaveTextContent("[]");
    expect(screen.getByTestId("message")).toHaveTextContent("");
  });

  it("does not retry failed requests (retry: false)", async () => {
    let calls = 0;
    server.use(
      http.get(DEPARTMENT_SUMMARY, () => {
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
        expect(screen.getByTestId("state")).toHaveTextContent("error"),
      { timeout: 5000 },
    );
    expect(calls).toBe(1);
  });

  it("surfaces a success:false body as an error (ensureSuccess)", async () => {
    let calls = 0;
    server.use(
      http.get(DEPARTMENT_SUMMARY, () => {
        calls += 1;
        return HttpResponse.json({
          success: false,
          message: "Closed evaluation scope required.",
          data: null,
        });
      }),
    );

    await renderProbe();

    await waitFor(
      () =>
        expect(screen.getByTestId("state")).toHaveTextContent("error"),
      { timeout: 5000 },
    );
    expect(screen.getByTestId("message")).toHaveTextContent(
      "Closed evaluation scope required.",
    );
    expect(calls).toBe(1);
  });

  it("stays idle when disabled", async () => {
    let calls = 0;
    server.use(
      http.get(DEPARTMENT_SUMMARY, () => {
        calls += 1;
        return HttpResponse.json(apiSuccess(wireRows));
      }),
    );

    await renderProbe(false);

    expect(screen.getByTestId("state")).toHaveTextContent("loading");
    await waitFor(() =>
      expect(screen.getByTestId("fetch")).toHaveTextContent("idle"),
    );
    await waitFor(() => expect(calls).toBe(0));
  });

  it("builds a stable query key from the filter under the shared report root", () => {
    expect(
      departmentSummaryKeys.overviewDepartmentSummary(filter),
    ).toEqual([
      "employeeEvaluationReports",
      "overviewDepartmentSummary",
      filter,
    ]);
  });

  it("keeps a truthful computed 0 average as 0 (never null) per Q6.5", async () => {
    server.use(
      http.get(DEPARTMENT_SUMMARY, () =>
        HttpResponse.json(
          apiSuccess([
            {
              departmentId: 4,
              departmentName: "Support",
              templateId: 1,
              evaluatedCount: 2,
              averageScore: 0,
              finalRate: "Poor",
            },
          ]),
        ),
      ),
    );

    await renderProbe();

    await waitFor(
      () =>
        expect(screen.getByTestId("state")).toHaveTextContent("success"),
      { timeout: 5000 },
    );
    expect(screen.getByTestId("rows")).toHaveTextContent(
      '[4,"Support",1,2,0,0]',
    );
  });
});
