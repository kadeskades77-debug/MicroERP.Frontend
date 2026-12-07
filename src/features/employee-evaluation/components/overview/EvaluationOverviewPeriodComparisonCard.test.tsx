import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "../../../../test/render";
import type { PeriodComparisonDto } from "../../types/overviewPeriodComparison.types";
import {
  EvaluationOverviewPeriodComparisonCard,
  type EvaluationOverviewPeriodComparisonCardProps,
} from "./EvaluationOverviewPeriodComparisonCard";

// Populated response covering: a normal shared template with a
// positive delta, a soft-deleted template present only in the
// current period (null previous side + null comparison), and a
// template present only in the previous period (null current
// side). Row order deliberately NOT sorted by id to prove the
// card keeps the backend's order.
const baseData: PeriodComparisonDto = {
  currentPeriod: { label: "January 2026", startDate: "2026-01-01" },
  previousPeriod: { label: "December 2025", startDate: "2025-12-01" },
  templates: [
    {
      templateId: 5,
      templateName: "Beta Template",
      templateIsDeleted: false,
      currentPeriod: { average: 88.5, count: 12 },
      previousPeriod: { average: 83.25, count: 10 },
      comparison: { deltaPoints: 5.25, deltaPercent: 6.31 },
    },
    {
      templateId: 3,
      templateName: "Alpha Template",
      templateIsDeleted: true,
      currentPeriod: { average: 90, count: 4 },
      previousPeriod: null,
      comparison: null,
    },
    {
      templateId: 7,
      templateName: null,
      templateIsDeleted: false,
      currentPeriod: null,
      previousPeriod: { average: 70, count: 2 },
      comparison: null,
    },
  ],
};

const defaultProps: EvaluationOverviewPeriodComparisonCardProps = {
  loading: false,
  error: false,
  data: baseData,
  onRetry: () => {},
};

async function renderCard(
  props: Partial<EvaluationOverviewPeriodComparisonCardProps> = {},
  options: { language?: "en" | "ar" } = {},
) {
  return await renderWithProviders(
    <EvaluationOverviewPeriodComparisonCard
      {...defaultProps}
      {...props}
    />,
    { ...(options.language ? { language: options.language } : {}) },
  );
}

describe("EvaluationOverviewPeriodComparisonCard", () => {
  it("renders metadata, columns and rows in backend order with signed deltas", async () => {
    await renderCard();

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Period comparison",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("January 2026")).toBeInTheDocument();
    expect(screen.getByText("2026-01-01")).toBeInTheDocument();
    expect(screen.getByText("December 2025")).toBeInTheDocument();
    expect(screen.getByText("2025-12-01")).toBeInTheDocument();

    expect(screen.getByText("Template")).toBeInTheDocument();
    expect(screen.getByText("Current avg")).toBeInTheDocument();
    expect(screen.getByText("Current count")).toBeInTheDocument();
    expect(screen.getByText("Previous avg")).toBeInTheDocument();
    expect(screen.getByText("Previous count")).toBeInTheDocument();
    expect(screen.getByText("Change (points)")).toBeInTheDocument();
    expect(screen.getByText("Change (%)")).toBeInTheDocument();

    const table = screen.getByRole("table", {
      name: "Period comparison",
    });

    // Backend order preserved (5, 3, 7 — NOT re-sorted client-side).
    const headers = within(table).getAllByRole("rowheader");
    expect(headers).toHaveLength(3);
    expect(headers[0]).toHaveTextContent("Beta Template");
    expect(headers[1]).toHaveTextContent("Alpha Template");
    expect(headers[2]).toHaveTextContent("#7");

    // Beta: full side values + signed deltas (sign in text, not color).
    const betaCells = within(
      headers[0].parentElement!,
    ).getAllByRole("cell");
    expect(betaCells[0]).toHaveTextContent("88.50");
    expect(betaCells[1]).toHaveTextContent("12");
    expect(betaCells[2]).toHaveTextContent("83.25");
    expect(betaCells[3]).toHaveTextContent("10");
    expect(betaCells[4]).toHaveTextContent("+5.25");
    expect(betaCells[5]).toHaveTextContent("+6.31%");

    // Alpha (current-only): missing side and comparison stay "—".
    const alphaCells = within(
      headers[1].parentElement!,
    ).getAllByRole("cell");
    expect(alphaCells[0]).toHaveTextContent("90.00");
    expect(alphaCells[1]).toHaveTextContent("4");
    expect(alphaCells[2]).toHaveTextContent("—");
    expect(alphaCells[3]).toHaveTextContent("—");
    expect(alphaCells[4]).toHaveTextContent("—");
    expect(alphaCells[5]).toHaveTextContent("—");
    expect(
      within(headers[1]).getByText("Deleted"),
    ).toBeInTheDocument();

    // #7 (previous-only, unresolved name): id fallback + null current side.
    const prevOnlyCells = within(
      headers[2].parentElement!,
    ).getAllByRole("cell");
    expect(prevOnlyCells[0]).toHaveTextContent("—");
    expect(prevOnlyCells[1]).toHaveTextContent("—");
    expect(prevOnlyCells[2]).toHaveTextContent("70.00");
    expect(prevOnlyCells[3]).toHaveTextContent("2");
    expect(prevOnlyCells[4]).toHaveTextContent("—");
    expect(prevOnlyCells[5]).toHaveTextContent("—");

    expect(
      screen.getByText(
        "A + sign means the current period is higher; a − sign means lower.",
      ),
    ).toBeInTheDocument();
    expect(table.ownerDocument.body).not.toHaveTextContent("null");
  });

  it("renders — for a null average (never a fabricated 0), 0.00 for a truthful 0, and signed negative deltas", async () => {
    await renderCard({
      data: {
        currentPeriod: { label: "January 2026", startDate: "2026-01-01" },
        previousPeriod: {
          label: "December 2025",
          startDate: "2025-12-01",
        },
        templates: [
          {
            templateId: 1,
            templateName: "Null Avg",
            templateIsDeleted: false,
            currentPeriod: { average: null, count: 3 },
            previousPeriod: null,
            comparison: null,
          },
          {
            templateId: 2,
            templateName: "Zero Avg",
            templateIsDeleted: false,
            currentPeriod: { average: 0, count: 4 },
            previousPeriod: { average: 0, count: 1 },
            comparison: { deltaPoints: 0, deltaPercent: null },
          },
          {
            templateId: 4,
            templateName: "Decline",
            templateIsDeleted: false,
            currentPeriod: { average: 47.78, count: 5 },
            previousPeriod: { average: 50, count: 5 },
            comparison: { deltaPoints: -2.22, deltaPercent: -4.44 },
          },
        ],
      },
    });

    const table = screen.getByRole("table");
    const headers = within(table).getAllByRole("rowheader");

    // Null average renders —, never 0.00.
    const nullCells = within(
      headers[0].parentElement!,
    ).getAllByRole("cell");
    expect(nullCells[0]).toHaveTextContent("—");
    expect(nullCells[0]).not.toHaveTextContent("0.00");
    expect(nullCells[1]).toHaveTextContent("3");

    // Truthful 0 renders 0.00; null deltaPercent stays — (never 0).
    const zeroCells = within(
      headers[1].parentElement!,
    ).getAllByRole("cell");
    expect(zeroCells[0]).toHaveTextContent("0.00");
    expect(zeroCells[2]).toHaveTextContent("0.00");
    expect(zeroCells[4]).toHaveTextContent("0.00");
    expect(zeroCells[5]).toHaveTextContent("—");

    // Negative delta carries an explicit minus sign.
    const declineCells = within(
      headers[2].parentElement!,
    ).getAllByRole("cell");
    expect(declineCells[4]).toHaveTextContent("-2.22");
    expect(declineCells[5]).toHaveTextContent("-4.44%");

    expect(table).not.toHaveTextContent("null");
  });

  it("shows the explicit no-previous state with the identified per-template count fallback while keeping previous averages as —", async () => {
    await renderCard({
      data: {
        currentPeriod: { label: "January 2026", startDate: "2026-01-01" },
        previousPeriod: null,
        templates: [
          {
            templateId: 9,
            templateName: "Solo Template",
            templateIsDeleted: false,
            currentPeriod: { average: 85.5, count: 20 },
            previousPeriod: null,
            comparison: null,
          },
        ],
      },
    });

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("No previous period available");
    expect(alert).toHaveTextContent(
      "This period has no closed previous period to compare against",
    );
    expect(alert).toHaveTextContent(
      "The Previous count column repeats the current period's count as a fallback — it does not imply that an actual previous period exists.",
    );

    // Current-period data stays usable; previous average and both
    // delta cells stay —, while the previous COUNT cell carries the
    // approved per-template current-count fallback (R1/T4).
    const table = screen.getByRole("table");
    const cells = within(
      within(table).getAllByRole("rowheader")[0].parentElement!,
    ).getAllByRole("cell");
    expect(cells[0]).toHaveTextContent("85.50");
    expect(cells[1]).toHaveTextContent("20");
    expect(cells[2]).toHaveTextContent("—");
    expect(cells[3]).toHaveTextContent("20");
    expect(cells[4]).toHaveTextContent("—");
    expect(cells[5]).toHaveTextContent("—");

    // Delta sign caption only shown when a previous period exists.
    expect(
      screen.queryByText(
        "A + sign means the current period is higher; a − sign means lower.",
      ),
    ).not.toBeInTheDocument();

    // Distinct from the empty state.
    expect(
      screen.queryByRole("heading", { level: 3 }),
    ).not.toBeInTheDocument();
  });

  it("shows the empty state for a successful response with zero templates (distinct from no-previous)", async () => {
    await renderCard({
      data: {
        currentPeriod: { label: "January 2026", startDate: "2026-01-01" },
        previousPeriod: {
          label: "December 2025",
          startDate: "2025-12-01",
        },
        templates: [],
      },
    });

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "No templates in scope",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "The period comparison will appear here once template-level evaluation results for the selected periods are available.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("announces loading with aria-busy and skeletons", async () => {
    await renderCard({ loading: true, data: null });

    expect(
      document.querySelector('[aria-busy="true"]'),
    ).not.toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading period comparison...",
    );
    expect(
      document.querySelectorAll(".MuiSkeleton-root").length,
    ).toBeGreaterThan(0);
    expect(
      screen.queryByRole("table"),
    ).not.toBeInTheDocument();
  });

  it("surfaces the error with a Retry action that calls onRetry", async () => {
    const onRetry = vi.fn();
    await renderCard({ error: true, data: null, onRetry });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Failed to load period comparison.",
    );

    await userEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders no body while data has not been requested yet (data === null)", async () => {
    await renderCard({ data: null });

    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 3 }),
    ).not.toBeInTheDocument();
    expect(
      document.querySelector('[aria-busy="true"]'),
    ).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent(
      "No templates in scope",
    );
  });

  it("renders Arabic labels when the language is ar", async () => {
    await renderCard({}, { language: "ar" });

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "مقارنة الفترات",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("القالب")).toBeInTheDocument();
    expect(screen.getByText("متوسط الفترة الحالية")).toBeInTheDocument();
    expect(screen.getByText("عدد الفترة الحالية")).toBeInTheDocument();
    expect(screen.getByText("متوسط الفترة السابقة")).toBeInTheDocument();
    expect(screen.getByText("التغيّر (نقاط)")).toBeInTheDocument();
    expect(screen.getByText("التغيّر (٪)")).toBeInTheDocument();
    expect(screen.getByText("محذوف")).toBeInTheDocument();
    expect(screen.getByText("88.50")).toBeInTheDocument();
    expect(screen.getByText("+5.25")).toBeInTheDocument();
  });
});
