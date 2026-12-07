import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import { useLatestClosedEvaluationPeriod } from "./useLatestClosedEvaluationPeriod";

const LATEST_CLOSED = "*/employee-evaluations/periods/latest-closed";

function Probe() {
  const query = useLatestClosedEvaluationPeriod();
  const state = query.isError
    ? "error"
    : query.isSuccess
      ? "success"
      : "loading";
  return <span data-testid="state">{state}</span>;
}

async function renderProbe() {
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
  return renderWithProviders(<Probe />, { queryClient });
}

describe("useLatestClosedEvaluationPeriod — status-aware retry policy", () => {
  it("retries a 500 exactly once before surfacing the error", async () => {
    let calls = 0;
    server.use(
      http.get(LATEST_CLOSED, () => {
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
    expect(calls).toBe(2);
  });

  it("does not retry a 404 (terminal status)", async () => {
    let calls = 0;
    server.use(
      http.get(LATEST_CLOSED, () => {
        calls += 1;
        return HttpResponse.json(
          { success: false, message: "missing", data: null },
          { status: 404 },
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

  it("resolves successfully for a 200 payload", async () => {
    server.use(
      http.get(LATEST_CLOSED, () =>
        HttpResponse.json({
          success: true,
          message: "",
          data: {
            id: 1,
            name: "January 2026",
            startDate: "2026-01-01",
            endDate: "2026-01-31",
            status: 2,
            isActive: false,
          },
        }),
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
  });
});
