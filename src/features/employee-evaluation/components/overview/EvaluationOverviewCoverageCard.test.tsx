import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "../../../../test/render";
import type { OverviewCoverageDto } from "../../types/overviewCoverage.types";
import {
  EvaluationOverviewCoverageCard,
  type EvaluationOverviewCoverageCardProps,
} from "./EvaluationOverviewCoverageCard";

const baseData: OverviewCoverageDto = {
  eligibleEmployees: 10,
  closedPeriodsInScope: 1,
  opportunities: 20,
  coveredOpportunities: 15,
  completionRate: 75,
  uniqueEmployeesEvaluated: 8,
};

const defaultProps: EvaluationOverviewCoverageCardProps = {
  loading: false,
  forbidden: false,
  error: false,
  data: baseData,
  onRetry: () => {},
};

async function renderCard(
  props: Partial<EvaluationOverviewCoverageCardProps> = {},
  options: { language?: "en" | "ar" } = {},
) {
  return await renderWithProviders(
    <EvaluationOverviewCoverageCard {...defaultProps} {...props} />,
    { ...(options.language ? { language: options.language } : {}) },
  );
}

describe("EvaluationOverviewCoverageCard", () => {
  it("renders all six coverage metrics when data is available", async () => {
    await renderCard();

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Evaluation coverage",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("Eligible employees")).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("Closed periods in scope")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("Evaluation opportunities")).toBeInTheDocument();
    expect(screen.getByText("20")).toBeInTheDocument();
    expect(screen.getByText("Covered opportunities")).toBeInTheDocument();
    expect(screen.getByText("15")).toBeInTheDocument();
    expect(screen.getByText("Completion rate")).toBeInTheDocument();
    expect(screen.getByText("75%")).toBeInTheDocument();
    expect(screen.getByText("Employees evaluated")).toBeInTheDocument();
    expect(screen.getByText("8")).toBeInTheDocument();
  });

  it("renders an em dash with a caption when completionRate is null (never 0%)", async () => {
    await renderCard({ data: { ...baseData, completionRate: null } });

    expect(screen.getByText("—")).toBeInTheDocument();
    expect(
      screen.getByText("No opportunities recorded for this scope."),
    ).toBeInTheDocument();
    expect(screen.queryByText("0%")).not.toBeInTheDocument();
  });

  it("renders a real 0% when completionRate is 0", async () => {
    await renderCard({ data: { ...baseData, completionRate: 0 } });

    expect(screen.getByText("0%")).toBeInTheDocument();
    expect(screen.queryByText("—")).not.toBeInTheDocument();
    expect(
      screen.queryByText("No opportunities recorded for this scope."),
    ).not.toBeInTheDocument();
  });

  it("announces loading with aria-busy and skeletons", async () => {
    await renderCard({ loading: true, data: null });

    expect(
      document.querySelector('[aria-busy="true"]'),
    ).not.toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading coverage metrics...",
    );
    expect(
      document.querySelectorAll(".MuiSkeleton-root").length,
    ).toBeGreaterThan(0);
  });

  it("shows the forbidden state without a retry action", async () => {
    await renderCard({ forbidden: true, error: true, data: null });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "You do not have permission to view coverage metrics.",
    );
    expect(
      screen.queryByRole("button", { name: "Retry" }),
    ).not.toBeInTheDocument();
  });

  it("surfaces the error with a Retry action that calls onRetry", async () => {
    const onRetry = vi.fn();
    await renderCard({ error: true, data: null, onRetry });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Failed to load coverage metrics.",
    );

    await userEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("shows the empty state when no data is available", async () => {
    await renderCard({ data: null });

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "No coverage data",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Coverage metrics will appear here once evaluation data for the selected scope is available.",
      ),
    ).toBeInTheDocument();
  });

  it("renders Arabic metric labels when the language is ar", async () => {
    await renderCard({}, { language: "ar" });

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "تغطية التقييم",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("الموظفون المؤهلون")).toBeInTheDocument();
    expect(screen.getByText("75%")).toBeInTheDocument();
  });
});
