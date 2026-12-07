import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { apiSuccess } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import { employeeEvaluationReportKeys } from "../report-query-keys";
import { EvaluationReportPeriod } from "../types/employeeEvaluation.types";
import type { OverviewDistributionBucketDto } from "../types/overviewDistribution.types";
import { useOverviewDistribution } from "./useOverviewDistribution";

const DISTRIBUTION =
  "*/employee-evaluations/reports/overview/distribution";

// Wire format: the backend serializes FinalRate as the enum name
// (JsonStringEnumConverter). Five buckets in enum order, including a
// truthful zero-count bucket and an independently rounded share.
const distributionBuckets: OverviewDistributionBucketDto[] = [
  { finalRate: "Poor", count: 0, share: 0 },
  { finalRate: "Acceptable", count: 3, share: 33.33 },
  { finalRate: "Good", count: 4, share: 44.44 },
  { finalRate: "VeryGood", count: 2, share: 22.22 },
  { finalRate: "Excellent", count: 0, share: 0 },
];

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
  const query = useOverviewDistribution(filter, { enabled });
  const state = query.isError
    ? "error"
    : query.isSuccess
      ? "success"
      : "loading";
  const buckets = query.data?.data;
  return (
    <>
      <span data-testid="state">{state}</span>
      <span data-testid="fetch">{query.fetchStatus}</span>
      <span data-testid="buckets">
        {buckets == null
          ? "none"
          : JSON.stringify(
              buckets.map((b) => [b.finalRate, b.count, b.share]),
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

describe("useOverviewDistribution (P1 query layer)", () => {
  it("serializes the filter as query params without departmentId and returns the buckets", async () => {
    let captured: URLSearchParams | null = null;
    server.use(
      http.get(DISTRIBUTION, ({ request }) => {
        captured = new URL(request.url).searchParams;
        return HttpResponse.json(apiSuccess(distributionBuckets));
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
    expect(captured!.get("departmentId")).toBeNull();
    expect(captured!.get("templateId")).toBeNull();
    expect(screen.getByTestId("buckets")).toHaveTextContent(
      '["Poor",0,0]',
    );
    expect(screen.getByTestId("buckets")).toHaveTextContent(
      '["Acceptable",3,33.33]',
    );
  });

  it("resolves a successful empty array as success data (P5 no-data, not an error)", async () => {
    server.use(
      http.get(DISTRIBUTION, () =>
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
    expect(screen.getByTestId("buckets")).toHaveTextContent("[]");
    expect(screen.getByTestId("message")).toHaveTextContent("");
  });

  it("does not retry failed requests (retry: false)", async () => {
    let calls = 0;
    server.use(
      http.get(DISTRIBUTION, () => {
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
      http.get(DISTRIBUTION, () => {
        calls += 1;
        return HttpResponse.json({
          success: false,
          message: "Template not found.",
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
      "Template not found.",
    );
    expect(calls).toBe(1);
  });

  it("stays idle when disabled", async () => {
    let calls = 0;
    server.use(
      http.get(DISTRIBUTION, () => {
        calls += 1;
        return HttpResponse.json(apiSuccess(distributionBuckets));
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
      employeeEvaluationReportKeys.overviewDistribution(filter),
    ).toEqual([
      "employeeEvaluationReports",
      "overviewDistribution",
      filter,
    ]);
  });
});
