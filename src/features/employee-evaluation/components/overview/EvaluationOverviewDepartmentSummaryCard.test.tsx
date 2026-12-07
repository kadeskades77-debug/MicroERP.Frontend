import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "../../../../test/render";
import type { OverviewDepartmentSummaryRowDto } from "../../types/overviewDepartmentSummary.types";
import {
  EvaluationOverviewDepartmentSummaryCard,
  type EvaluationOverviewDepartmentSummaryCardProps,
} from "./EvaluationOverviewDepartmentSummaryCard";

// Populated response: one evaluated department + one P5 Option A
// zero-evaluation department (count 0, null metrics, templateId 0).
const baseData: OverviewDepartmentSummaryRowDto[] = [
  {
    departmentId: 1,
    departmentName: "Engineering",
    templateId: 3,
    evaluatedCount: 12,
    averageScore: 84.37,
    finalRate: 3,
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

const defaultProps: EvaluationOverviewDepartmentSummaryCardProps = {
  loading: false,
  error: false,
  data: baseData,
  onRetry: () => {},
};

async function renderCard(
  props: Partial<EvaluationOverviewDepartmentSummaryCardProps> = {},
  options: { language?: "en" | "ar" } = {},
) {
  return await renderWithProviders(
    <EvaluationOverviewDepartmentSummaryCard
      {...defaultProps}
      {...props}
    />,
    { ...(options.language ? { language: options.language } : {}) },
  );
}

describe("EvaluationOverviewDepartmentSummaryCard", () => {
  it("renders the populated response with department rows, counts and averages", async () => {
    await renderCard();

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Department summary",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("Department")).toBeInTheDocument();
    expect(screen.getByText("Template ID")).toBeInTheDocument();
    expect(screen.getByText("Evaluated")).toBeInTheDocument();
    expect(screen.getByText("Average score")).toBeInTheDocument();
    expect(screen.getByText("Final rate")).toBeInTheDocument();

    const table = screen.getByRole("table", {
      name: "Department summary",
    });

    // Evaluated department: real average at 2 dp, final-rate label.
    expect(
      within(table).getByRole("rowheader", { name: /Engineering/ }),
    ).toBeInTheDocument();
    expect(within(table).getByText("3")).toBeInTheDocument();
    expect(within(table).getByText("12")).toBeInTheDocument();
    expect(within(table).getByText("84.37")).toBeInTheDocument();
    expect(within(table).getByText("Very Good")).toBeInTheDocument();

    // Zero-evaluation department stays visible (P5 Option A) with
    // EvaluatedCount 0, Template ID — and — for both metrics.
    expect(
      within(table).getByRole("rowheader", { name: /Sales/ }),
    ).toBeInTheDocument();
    expect(within(table).getByText("0")).toBeInTheDocument();
    expect(within(table).getAllByText("—").length).toBeGreaterThan(0);
    expect(within(table).queryByText("0.00")).not.toBeInTheDocument();
    expect(within(table).queryByText("null")).not.toBeInTheDocument();
  });

  it("renders — for a null average (never a fabricated 0) and 0.00 for a truthful computed 0", async () => {
    await renderCard({
      data: [
        {
          departmentId: 5,
          departmentName: "NoData Dept",
          templateId: 2,
          evaluatedCount: 0,
          averageScore: null,
          finalRate: null,
        },
        {
          departmentId: 6,
          departmentName: "ZeroAvg Dept",
          templateId: 2,
          evaluatedCount: 4,
          averageScore: 0,
          finalRate: 0,
        },
      ],
    });

    const table = screen.getByRole("table");
    const nullRow = within(table).getByRole("rowheader", {
      name: /NoData Dept/,
    });
    const zeroRow = within(table).getByRole("rowheader", {
      name: /ZeroAvg Dept/,
    });

    expect(within(nullRow.parentElement!).getAllByText("—")).toHaveLength(2);
    expect(
      within(nullRow.parentElement!).queryByText("0.00"),
    ).not.toBeInTheDocument();

    expect(within(zeroRow.parentElement!).getByText("0.00")).toBeInTheDocument();
    expect(
      within(zeroRow.parentElement!).queryByText("—"),
    ).not.toBeInTheDocument();
    expect(within(zeroRow.parentElement!).getByText("Poor")).toBeInTheDocument();
  });

  it("renders — for the templateId 0 no-template sentinel instead of an invented name", async () => {
    await renderCard();

    const table = screen.getByRole("table");
    const salesRow = within(table).getByRole("rowheader", {
      name: /Sales/,
    });
    // role=cell matches only <td>; the row header <th> is excluded,
    // so the first cell is Template ID.
    const cells = within(salesRow.parentElement!).getAllByRole("cell");
    // Template ID | Evaluated | Average | Final rate
    expect(cells[0]).toHaveTextContent("—");
    expect(cells[0]).not.toHaveTextContent("0");
    expect(cells[1]).toHaveTextContent("0");
  });

  it("announces loading with aria-busy and skeletons", async () => {
    await renderCard({ loading: true, data: null });

    expect(
      document.querySelector('[aria-busy="true"]'),
    ).not.toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading department summary...",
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
      "Failed to load department summary.",
    );

    await userEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("shows the empty state for a successful empty response", async () => {
    await renderCard({ data: [] });

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "No department data",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "The department summary will appear here once evaluation data for the selected scope is available.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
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
      "No department data",
    );
  });

  it("renders Arabic labels when the language is ar", async () => {
    await renderCard({}, { language: "ar" });

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "ملخص الأقسام",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("القسم")).toBeInTheDocument();
    expect(screen.getByText("معرّف القالب")).toBeInTheDocument();
    expect(screen.getByText("المُقيَّمون")).toBeInTheDocument();
    expect(screen.getByText("متوسط الدرجة")).toBeInTheDocument();
    expect(screen.getByText("التقييم النهائي")).toBeInTheDocument();
    expect(screen.getByText("84.37")).toBeInTheDocument();
    expect(screen.getByText("جيد جداً")).toBeInTheDocument();
  });
});
