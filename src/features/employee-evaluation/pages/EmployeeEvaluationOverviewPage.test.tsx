import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { permissions } from "../../../app/authorization";
import { formatDate } from "../../../app/i18n";
import { apiSuccess, makePeriod } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import { EmployeeEvaluationOverviewPage } from "./EmployeeEvaluationOverviewPage";

// jsdom has no ResizeObserver; the Trend card's recharts
// ResponsiveContainer requires one (same mock as the Trend card test).
class ResizeObserverMock {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver =
  ResizeObserverMock as unknown as typeof ResizeObserver;

const LATEST_CLOSED = "*/employee-evaluations/periods/latest-closed";
const COVERAGE =
  "*/employee-evaluations/reports/overview/coverage";
const SUMMARY =
  "*/employee-evaluations/reports/overview/summary";
const DISTRIBUTION =
  "*/employee-evaluations/reports/overview/distribution";
const DEPARTMENT_SUMMARY =
  "*/employee-evaluations/reports/department-summary";
const TOP_LOW = "*/employee-evaluations/top-low/ranking";
const TREND = "*/employee-evaluations/reports/trend";
const PERIOD_COMPARISON =
  "*/employee-evaluations/reports/period-comparison";

const coveragePayload = {
  eligibleEmployees: 10,
  closedPeriodsInScope: 1,
  opportunities: 20,
  coveredOpportunities: 15,
  completionRate: 75,
  uniqueEmployeesEvaluated: 8,
};

const summaryPayload = {
  templateAverages: [
    {
      templateId: 3,
      templateName: "Standard Evaluation",
      averageScore: 84.37,
    },
  ],
  totalEvaluations: 42,
  evaluatedEmployees: 30,
};

const distributionPayload = [
  { finalRate: "Poor", count: 2, share: 4.76 },
  { finalRate: "Acceptable", count: 6, share: 14.29 },
  { finalRate: "Good", count: 15, share: 35.71 },
  { finalRate: "VeryGood", count: 12, share: 28.57 },
  { finalRate: "Excellent", count: 7, share: 16.67 },
];

const topLowPayload = [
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
    type: "Low",
  },
];

function makeClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        retryDelay: 0,
        refetchOnWindowFocus: false,
        gcTime: 0,
      },
    },
  });
}

function mockCoverage(): void {
  server.use(
    http.get(COVERAGE, () =>
      HttpResponse.json(apiSuccess(coveragePayload)),
    ),
  );
}

function mockSummary(): void {
  server.use(
    http.get(SUMMARY, () =>
      HttpResponse.json(apiSuccess(summaryPayload)),
    ),
  );
}

function mockDistribution(): void {
  server.use(
    http.get(DISTRIBUTION, () =>
      HttpResponse.json(apiSuccess(distributionPayload)),
    ),
  );
}

const departmentSummaryPayload = [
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

function mockDepartmentSummary(): void {
  server.use(
    http.get(DEPARTMENT_SUMMARY, () =>
      HttpResponse.json(apiSuccess(departmentSummaryPayload)),
    ),
  );
}

function mockTopLow(): void {
  server.use(
    http.get(TOP_LOW, () =>
      HttpResponse.json(apiSuccess(topLowPayload)),
    ),
  );
}

// Trend/PC fixtures use format-correct labels ("Month YYYY")
// deliberately set to December/November 2025 so they never collide
// with the exact-text "January 2026" scope assertions in the
// existing tests (getByText/findByText require a unique match).
const trendPayload = [
  {
    year: 2025,
    month: 12,
    periodLabel: "December 2025",
    templateId: 3,
    templateName: "Standard",
    templateIsDeleted: false,
    averageScore: 91.25,
    evaluatedCount: 14,
    finalRate: "Excellent",
  },
  {
    year: 2025,
    month: 12,
    periodLabel: "December 2025",
    templateId: 4,
    templateName: "Legacy (Deleted)",
    templateIsDeleted: true,
    averageScore: null,
    evaluatedCount: 0,
    finalRate: null,
  },
];

const periodComparisonPayload = {
  currentPeriod: { label: "December 2025", startDate: "2025-12-01" },
  previousPeriod: { label: "November 2025", startDate: "2025-11-01" },
  templates: [
    {
      templateId: 3,
      templateName: "Standard Evaluation",
      templateIsDeleted: false,
      currentPeriod: { average: 86.5, count: 14 },
      previousPeriod: { average: 80.25, count: 10 },
      comparison: { deltaPoints: 6.25, deltaPercent: 7.79 },
    },
  ],
};

let trendRequestCount = 0;
let periodComparisonRequestCount = 0;

function mockTrend(): void {
  server.use(
    http.get(TREND, () => {
      trendRequestCount += 1;
      return HttpResponse.json(apiSuccess(trendPayload));
    }),
  );
}

function mockPeriodComparison(): void {
  server.use(
    http.get(PERIOD_COMPARISON, () => {
      periodComparisonRequestCount += 1;
      return HttpResponse.json(apiSuccess(periodComparisonPayload));
    }),
  );
}

async function renderPage(
  options: { permissions?: string[]; language?: "en" | "ar" } = {},
) {
    mockCoverage();
    mockSummary();
    mockDistribution();
    mockDepartmentSummary();
    mockTopLow();
    mockTrend();
    mockPeriodComparison();
  return renderWithProviders(<EmployeeEvaluationOverviewPage />, {
    queryClient: makeClient(),
    permissions: options.permissions ?? [
      permissions.employeeEvaluation.view,
    ],
    ...(options.language ? { language: options.language } : {}),
  });
}

describe("EmployeeEvaluationOverviewPage — closed-period scope states", () => {
  it("announces loading with aria-busy until the closed period resolves", async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });

    server.use(
      http.get(LATEST_CLOSED, async () => {
        await gate;
        return HttpResponse.json(apiSuccess(makePeriod()));
      }),
    );

    await renderPage();

    expect(
      screen.getAllByText("Loading evaluation scope...").length,
    ).toBeGreaterThan(0);
    expect(
      document.querySelector('[aria-busy="true"]'),
    ).not.toBeNull();

    release();

    expect(
      await screen.findByText("January 2026", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    await waitFor(
      () => {
        expect(
          document.querySelector('[aria-busy="true"]'),
        ).toBeNull();
      },
      { timeout: 5000 },
    );
  });

  it("renders period name, date range and closed status when loaded", async () => {
    server.use(
      http.get(LATEST_CLOSED, () =>
        HttpResponse.json(apiSuccess(makePeriod())),
      ),
    );

    await renderPage();

    expect(
      await screen.findByText("January 2026", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.getByText("Period")).toBeInTheDocument();
    expect(screen.getByText("Date range")).toBeInTheDocument();
    expect(
      screen.getByText(
        `${formatDate("2026-01-01")} – ${formatDate("2026-01-31")}`,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Status")).toBeInTheDocument();
    expect(screen.getByText("Closed")).toBeInTheDocument();
  });

  it("shows the empty state when the server reports 404 (no closed period)", async () => {
    server.use(
      http.get(LATEST_CLOSED, () =>
        HttpResponse.json(
          { success: false, message: "not found", data: null },
          { status: 404 },
        ),
      ),
    );

    await renderPage();

    expect(
      await screen.findByRole(
        "heading",
        { level: 3, name: "No closed evaluation period" },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "The evaluation scope will appear here once a period is closed.",
      ),
    ).toBeInTheDocument();
  });

  it("surfaces the scope error with a Retry action that recovers", async () => {
    server.use(
      http.get(LATEST_CLOSED, () =>
        HttpResponse.json(
          { success: false, message: "boom", data: null },
          { status: 500 },
        ),
      ),
    );

    await renderPage();

    const alert = await screen.findByRole(
      "alert",
      {},
      { timeout: 5000 },
    );
    expect(alert).toHaveTextContent(
      "Failed to load the evaluation scope.",
    );

    server.use(
      http.get(LATEST_CLOSED, () =>
        HttpResponse.json(apiSuccess(makePeriod())),
      ),
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Retry" }),
    );

    expect(
      await screen.findByText("January 2026", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
  });

  it("renders the access-denied state when the view permission is missing", async () => {
    await renderPage({ permissions: [] });

    expect(
      await screen.findByText(
        "You do not have permission to access this page.",
        {},
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Loading evaluation scope..."),
    ).not.toBeInTheDocument();
  });
});

describe("EmployeeEvaluationOverviewPage — accessibility & localization", () => {
  it("exposes a single page h1, a polite status region and named card groups", async () => {
    server.use(
      http.get(LATEST_CLOSED, () =>
        HttpResponse.json(apiSuccess(makePeriod())),
      ),
    );

    await renderPage();

    await screen.findByText("January 2026", {}, { timeout: 5000 });

    expect(
      screen.getAllByRole("heading", { level: 1 }),
    ).toHaveLength(1);

    const statusRegions = screen.getAllByRole("status");
    expect(
      statusRegions.some(
        (el) => el.textContent === "Period: January 2026",
      ),
    ).toBe(true);

    const groups = screen.getAllByRole("group");
    expect(groups.length).toBeGreaterThan(0);
    for (const group of groups) {
      expect(group).toHaveAccessibleName();
    }
  });

  it("renders the Arabic page title when the language is ar", async () => {
    server.use(
      http.get(LATEST_CLOSED, () =>
        HttpResponse.json(apiSuccess(makePeriod())),
      ),
    );

    await renderPage({ language: "ar" });

    expect(
      await screen.findByRole(
        "heading",
        {
          level: 1,
          name: "نظرة عامة على تقييم الموظفين",
        },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
  });
});

describe("EmployeeEvaluationOverviewPage — S-02 connection loss recovery", () => {
  it("recovers from a connection loss on the scope request", async () => {
    server.use(http.get(LATEST_CLOSED, () => HttpResponse.error()));

    await renderPage();

    const alert = await screen.findByRole(
      "alert",
      {},
      { timeout: 5000 },
    );
    expect(alert).toHaveTextContent(
      "Failed to load the evaluation scope.",
    );

    server.use(
      http.get(LATEST_CLOSED, () =>
        HttpResponse.json(apiSuccess(makePeriod())),
      ),
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Retry" }),
    );

    expect(
      await screen.findByText("January 2026", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("75%", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(
        document.querySelector('[aria-busy="true"]'),
      ).toBeNull();
    });
  });

  it("recovers from a connection loss on the coverage request", async () => {
    server.use(
      http.get(LATEST_CLOSED, () =>
        HttpResponse.json(apiSuccess(makePeriod())),
      ),
      http.get(COVERAGE, () => HttpResponse.error()),
      http.get(SUMMARY, () =>
        HttpResponse.json(apiSuccess(summaryPayload)),
      ),
      http.get(DISTRIBUTION, () =>
        HttpResponse.json(apiSuccess(distributionPayload)),
      ),
      http.get(DEPARTMENT_SUMMARY, () =>
        HttpResponse.json(apiSuccess(departmentSummaryPayload)),
      ),
      http.get(TOP_LOW, () =>
        HttpResponse.json(apiSuccess(topLowPayload)),
      ),
      http.get(TREND, () =>
        HttpResponse.json(apiSuccess(trendPayload)),
      ),
      http.get(PERIOD_COMPARISON, () =>
        HttpResponse.json(apiSuccess(periodComparisonPayload)),
      ),
    );

    await renderWithProviders(<EmployeeEvaluationOverviewPage />, {
      queryClient: makeClient(),
      permissions: [permissions.employeeEvaluation.view],
    });

    const alert = await screen.findByRole(
      "alert",
      {},
      { timeout: 5000 },
    );
    expect(alert).toHaveTextContent(
      "Failed to load coverage metrics.",
    );
    expect(
      await screen.findByText("January 2026", {}, { timeout: 5000 }),
    ).toBeInTheDocument();

    server.use(
      http.get(COVERAGE, () =>
        HttpResponse.json(apiSuccess(coveragePayload)),
      ),
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Retry" }),
    );

    expect(
      await screen.findByText("75%", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });
});

describe("EmployeeEvaluationOverviewPage — S-06 failed background refetch", () => {
  it("keeps previously loaded coverage data visible while a background refetch fails, then updates after retry", async () => {
    server.use(
      http.get(LATEST_CLOSED, () =>
        HttpResponse.json(apiSuccess(makePeriod())),
      ),
      http.get(COVERAGE, () =>
        HttpResponse.json(apiSuccess(coveragePayload)),
      ),
      http.get(SUMMARY, () =>
        HttpResponse.json(apiSuccess(summaryPayload)),
      ),
      http.get(DISTRIBUTION, () =>
        HttpResponse.json(apiSuccess(distributionPayload)),
      ),
      http.get(DEPARTMENT_SUMMARY, () =>
        HttpResponse.json(apiSuccess(departmentSummaryPayload)),
      ),
      http.get(TOP_LOW, () =>
        HttpResponse.json(apiSuccess(topLowPayload)),
      ),
      http.get(TREND, () =>
        HttpResponse.json(apiSuccess(trendPayload)),
      ),
      http.get(PERIOD_COMPARISON, () =>
        HttpResponse.json(apiSuccess(periodComparisonPayload)),
      ),
    );

    const { queryClient } = await renderWithProviders(
      <EmployeeEvaluationOverviewPage />,
      {
        queryClient: makeClient(),
        permissions: [permissions.employeeEvaluation.view],
      },
    );

    expect(
      await screen.findByText("75%", {}, { timeout: 5000 }),
    ).toBeInTheDocument();

    server.use(
      http.get(COVERAGE, () =>
        HttpResponse.json(
          { success: false, message: "boom", data: null },
          { status: 500 },
        ),
      ),
    );
    await queryClient.refetchQueries().catch(() => undefined);

    const alert = await screen.findByRole(
      "alert",
      {},
      { timeout: 5000 },
    );
    expect(alert).toHaveTextContent(
      "Failed to load coverage metrics.",
    );
    expect(screen.queryByText("75%")).toBeInTheDocument();

    server.use(
      http.get(COVERAGE, () =>
        HttpResponse.json(
          apiSuccess({ ...coveragePayload, completionRate: 80 }),
        ),
      ),
    );
    await userEvent.click(
      within(alert).getByRole("button", { name: "Retry" }),
    );

    expect(
      await screen.findByText("80%", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
    expect(screen.queryByText("75%")).not.toBeInTheDocument();
  });
});

describe("EmployeeEvaluationOverviewPage — cross-section integration (Summary/Distribution/Top-Low)", () => {
  it("renders Summary, Distribution and Top/Low together in section order", async () => {
    server.use(
      http.get(LATEST_CLOSED, () =>
        HttpResponse.json(apiSuccess(makePeriod())),
      ),
    );

    await renderPage();

    expect(
      await screen.findByText("January 2026", {}, { timeout: 5000 }),
    ).toBeInTheDocument();

    // Summary KPI data (totalEvaluations = 42)
    expect(
      await screen.findByText("42", {}, { timeout: 5000 }),
    ).toBeInTheDocument();

    // Distribution data (Good bucket share)
    expect(
      await screen.findByText("35.71%", {}, { timeout: 5000 }),
    ).toBeInTheDocument();

    // Top/Low ranking tables (both sections render their rows)
    expect(
      await screen.findByRole(
        "table",
        { name: "Top performers" },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("table", { name: "Low performers" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Alice Ahmed")).toHaveLength(2);
    expect(screen.getAllByText("Bob Sami")).toHaveLength(2);

    const summaryHeading = screen.getByRole("heading", {
      level: 2,
      name: "Summary KPIs",
    });
    const distributionHeading = screen.getByRole("heading", {
      level: 2,
      name: "Performance distribution",
    });
    const topLowHeading = screen.getByRole("heading", {
      level: 2,
      name: "Top & low performers",
    });

    expect(
      summaryHeading.compareDocumentPosition(distributionHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      distributionHeading.compareDocumentPosition(topLowHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("keeps Summary and Top/Low data visible when the Distribution request fails", async () => {
    server.use(
      http.get(LATEST_CLOSED, () =>
        HttpResponse.json(apiSuccess(makePeriod())),
      ),
      http.get(COVERAGE, () =>
        HttpResponse.json(apiSuccess(coveragePayload)),
      ),
      http.get(SUMMARY, () =>
        HttpResponse.json(apiSuccess(summaryPayload)),
      ),
      http.get(DISTRIBUTION, () =>
        HttpResponse.json(
          { success: false, message: "boom", data: null },
          { status: 500 },
        ),
      ),
      http.get(DEPARTMENT_SUMMARY, () =>
        HttpResponse.json(apiSuccess(departmentSummaryPayload)),
      ),
      http.get(TOP_LOW, () =>
        HttpResponse.json(apiSuccess(topLowPayload)),
      ),
      http.get(TREND, () =>
        HttpResponse.json(apiSuccess(trendPayload)),
      ),
      http.get(PERIOD_COMPARISON, () =>
        HttpResponse.json(apiSuccess(periodComparisonPayload)),
      ),
    );

    await renderWithProviders(<EmployeeEvaluationOverviewPage />, {
      queryClient: makeClient(),
      permissions: [permissions.employeeEvaluation.view],
    });

    const alert = await screen.findByRole(
      "alert",
      {},
      { timeout: 5000 },
    );
    expect(alert).toHaveTextContent(
      "Failed to load performance distribution.",
    );

    // The failing section must not hide successful sibling sections.
    expect(
      await screen.findByText("42", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(
      await screen.findAllByText("Alice Ahmed", {}, { timeout: 5000 }),
    ).toHaveLength(2);
    expect(screen.queryByText("35.71%")).not.toBeInTheDocument();
  });
});

describe("EmployeeEvaluationOverviewPage — Trend & Period Comparison integration", () => {
  it(
    "mounts Trend and PC between Department summary and Top/Low with data and exactly one request each",
    async () => {
      server.use(
        http.get(LATEST_CLOSED, () =>
          HttpResponse.json(apiSuccess(makePeriod())),
        ),
      );
      trendRequestCount = 0;
      periodComparisonRequestCount = 0;

      await renderPage();

    expect(
      await screen.findByText("January 2026", {}, { timeout: 5000 }),
    ).toBeInTheDocument();

    const dpHeading = screen.getByRole("heading", {
      level: 2,
      name: "Department summary",
    });
    const trendHeading = screen.getByRole("heading", {
      level: 2,
      name: "Performance trends",
    });
    const pcHeading = screen.getByRole("heading", {
      level: 2,
      name: "Period comparison",
    });
    const topLowHeading = screen.getByRole("heading", {
      level: 2,
      name: "Top & low performers",
    });

    // Approved order: DP → Trend → PC → Top/Low.
    expect(
      dpHeading.compareDocumentPosition(trendHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      trendHeading.compareDocumentPosition(pcHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      pcHeading.compareDocumentPosition(topLowHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    // Exactly one instance of each new card (no duplicates).
    expect(
      screen.getAllByRole("heading", {
        level: 2,
        name: "Performance trends",
      }),
    ).toHaveLength(1);
    expect(
      screen.getAllByRole("heading", {
        level: 2,
        name: "Period comparison",
      }),
    ).toHaveLength(1);

    // Trend card received its data (chart, legend, accessible table).
    expect(
      await screen.findByRole(
        "img",
        { name: "Average evaluation score by period and template" },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    const trendLegend = await screen.findByRole("list", {
      name: "Template",
    });
    expect(within(trendLegend).getByText("Standard")).toBeInTheDocument();
    const trendTable = await screen.findByRole("table", {
      name: "Trend data by period and template",
    });
    expect(within(trendTable).getByText("91.25")).toBeInTheDocument();

    // PC card received its data (signed delta included).
    const pcTable = await screen.findByRole("table", {
      name: "Period comparison",
    });
    expect(within(pcTable).getByText("86.50")).toBeInTheDocument();
    expect(within(pcTable).getByText("+6.25")).toBeInTheDocument();

    // DP remains rendered alongside the new cards.
    expect(
      await screen.findByRole("table", {
        name: "Department summary",
      }),
    ).toBeInTheDocument();

    // Exactly one request per new endpoint — no duplicate queries.
    expect(trendRequestCount).toBe(1);
    expect(periodComparisonRequestCount).toBe(1);
    },
    20000,
  );
});
