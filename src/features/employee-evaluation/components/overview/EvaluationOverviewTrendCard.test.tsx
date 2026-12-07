import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "../../../../test/render";
import type { TrendPointDto } from "../../types/overviewTrend.types";
import {
  EvaluationOverviewTrendCard,
  type EvaluationOverviewTrendCardProps,
} from "./EvaluationOverviewTrendCard";

// jsdom has no ResizeObserver; recharts' ResponsiveContainer requires one.
class ResizeObserverMock {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver =
  ResizeObserverMock as unknown as typeof ResizeObserver;

const marchTemplate1: TrendPointDto = {
  year: 2026,
  month: 3,
  periodLabel: "March 2026",
  templateId: 1,
  templateName: "Standard",
  templateIsDeleted: false,
  averageScore: 72.5,
  evaluatedCount: 4,
  finalRate: 2,
};

const marchTemplate2ZeroCell: TrendPointDto = {
  year: 2026,
  month: 3,
  periodLabel: "March 2026",
  templateId: 2,
  templateName: "Legacy (Deleted)",
  templateIsDeleted: true,
  averageScore: null,
  evaluatedCount: 0,
  finalRate: null,
};

const aprilTemplate1TruthfulZero: TrendPointDto = {
  year: 2026,
  month: 4,
  periodLabel: "April 2026",
  templateId: 1,
  templateName: "Standard",
  templateIsDeleted: false,
  averageScore: 0,
  evaluatedCount: 3,
  finalRate: 0,
};

const aprilTemplate2: TrendPointDto = {
  year: 2026,
  month: 4,
  periodLabel: "April 2026",
  templateId: 2,
  templateName: "Legacy (Deleted)",
  templateIsDeleted: true,
  averageScore: 88,
  evaluatedCount: 2,
  finalRate: 4,
};

const baseData: TrendPointDto[] = [
  // Deliberately shuffled — the card must order bucket-ASC then TemplateId-ASC.
  aprilTemplate2,
  marchTemplate1,
  aprilTemplate1TruthfulZero,
  marchTemplate2ZeroCell,
];

const defaultProps: EvaluationOverviewTrendCardProps = {
  loading: false,
  forbidden: false,
  error: false,
  data: baseData,
  onRetry: () => {},
};

async function renderCard(
  props: Partial<EvaluationOverviewTrendCardProps> = {},
  options: { language?: "en" | "ar" } = {},
) {
  return await renderWithProviders(
    <EvaluationOverviewTrendCard {...defaultProps} {...props} />,
    { ...(options.language ? { language: options.language } : {}) },
  );
}

function readTableRows(): string[][] {
  const table = screen.getByRole("table");
  const rows = within(table).getAllByRole("row").slice(1);
  return rows.map((row) => {
    const header = within(row).getAllByRole("rowheader")[0].textContent ?? "";
    const cells = within(row)
      .getAllByRole("cell")
      .map((cell) => cell.textContent ?? "");
    return [header, ...cells];
  });
}

describe("EvaluationOverviewTrendCard", () => {
  it("renders the populated multi-template view with legend and accessible chart name", async () => {
    await renderCard();

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Performance trends",
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole("img")).toHaveAttribute(
      "aria-label",
      "Average evaluation score by period and template",
    );

    const legend = screen.getByRole("list", { name: "Template" });
    expect(within(legend).getByText("Standard")).toBeInTheDocument();
    expect(
      within(legend).getByText("Legacy (Deleted)"),
    ).toBeInTheDocument();
  });

  it("orders table rows bucket-ASC then TemplateId-ASC regardless of payload order", async () => {
    await renderCard();

    expect(readTableRows()).toEqual([
      ["March 2026", "Standard", "72.5", "4"],
      ["March 2026", "Legacy (Deleted)", "—", "0"],
      ["April 2026", "Standard", "0", "3"],
      ["April 2026", "Legacy (Deleted)", "88", "2"],
    ]);
  });

  it("renders a null cell as em dash with count 0 (never a fabricated average of 0)", async () => {
    await renderCard();

    const zeroCellRow = readTableRows().find(
      (cells) => cells[0] === "March 2026" && cells[1] === "Legacy (Deleted)",
    );
    expect(zeroCellRow).toEqual([
      "March 2026",
      "Legacy (Deleted)",
      "—",
      "0",
    ]);
  });

  it("renders a truthful average of 0 as 0 (distinct from a null cell)", async () => {
    await renderCard();

    const truthfulZeroRow = readTableRows().find(
      (cells) => cells[0] === "April 2026" && cells[1] === "Standard",
    );
    expect(truthfulZeroRow).toEqual([
      "April 2026",
      "Standard",
      "0",
      "3",
    ]);
  });

  it("falls back to a template label when templateName is unresolvable", async () => {
    await renderCard({
      data: [
        {
          ...marchTemplate1,
          templateId: 9,
          templateName: null,
          templateIsDeleted: false,
        },
      ],
    });

    const legend = screen.getByRole("list", { name: "Template" });
    expect(within(legend).getByText("Template 9")).toBeInTheDocument();
    expect(readTableRows()).toEqual([
      ["March 2026", "Template 9", "72.5", "4"],
    ]);
  });

  it("announces loading with aria-busy and skeletons", async () => {
    await renderCard({ loading: true, data: null });

    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading trend data...",
    );
    expect(
      document.querySelectorAll(".MuiSkeleton-root").length,
    ).toBeGreaterThan(0);
  });

  it("shows the forbidden state without a retry action", async () => {
    await renderCard({ forbidden: true, error: true, data: null });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "You do not have permission to view trend data.",
    );
    expect(
      screen.queryByRole("button", { name: "Retry" }),
    ).not.toBeInTheDocument();
  });

  it("surfaces the error with a Retry action that calls onRetry", async () => {
    const onRetry = vi.fn();
    await renderCard({ error: true, data: null, onRetry });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Failed to load trend data.",
    );

    await userEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("keeps the chart rendered when a background refresh fails", async () => {
    const onRetry = vi.fn();
    await renderCard({ error: true, data: baseData, onRetry });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Failed to load trend data.",
    );
    expect(screen.getByRole("img")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("shows the empty state for an empty payload (data: [])", async () => {
    await renderCard({ data: [] });

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "No trend data",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Trend data will appear here once evaluation data for the selected scope is available.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("table"),
    ).not.toBeInTheDocument();
  });

  it("shows the empty state when no response is available (data: null)", async () => {
    await renderCard({ data: null });

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "No trend data",
      }),
    ).toBeInTheDocument();
  });

  it("renders Arabic strings when the language is ar", async () => {
    await renderCard({}, { language: "ar" });

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "اتجاهات الأداء",
      }),
    ).toBeInTheDocument();
    expect(readTableRows()[0]).toEqual([
      "March 2026",
      "Standard",
      "72.5",
      "4",
    ]);
    expect(screen.getByRole("table").querySelector("caption")?.textContent).toBe(
      "بيانات الاتجاهات حسب الفترة والقالب",
    );
  });
});
