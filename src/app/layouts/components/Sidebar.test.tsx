import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { permissions } from "../../authorization";
import { renderWithProviders } from "../../../test/render";
import { Sidebar } from "./Sidebar";

const VIEW = permissions.employeeEvaluation.view;

async function renderSidebar(
  route: string,
  perms: string[] = [VIEW],
) {
  return renderWithProviders(
    <Sidebar
      mobileOpen={false}
      collapsed={false}
      onMobileClose={() => {}}
      onToggleCollapse={() => {}}
    />,
    { route, permissions: perms },
  );
}

async function expandEvaluationSection(): Promise<void> {
  const header = screen.getByRole("button", {
    name: /Evaluation/,
  });
  if (header.getAttribute("aria-expanded") === "false") {
    await userEvent.click(header);
  }
}

function activeLinks(): HTMLElement[] {
  return screen
    .getAllByRole("link")
    .filter((link) => link.getAttribute("aria-current") === "page");
}

describe("Sidebar — S-08 active state", () => {
  it("marks the overview item as the active page on the overview route", async () => {
    await renderSidebar("/employee-evaluations/overview");
    await expandEvaluationSection();

    const overview = screen.getByRole("link", {
      name: "Employee Evaluation Overview",
    });
    expect(overview).toHaveAttribute("aria-current", "page");
    expect(overview).toHaveClass("Mui-selected");

    expect(
      screen.getByRole("link", { name: "Employee Evaluations" }),
    ).not.toHaveAttribute("aria-current");
    expect(
      screen.getByRole("link", { name: "Evaluation Reports" }),
    ).not.toHaveAttribute("aria-current");

    expect(activeLinks()).toHaveLength(1);
  });

  it("activates the list item for nested list routes", async () => {
    await renderSidebar("/employee-evaluations/1/edit");
    await expandEvaluationSection();

    expect(
      screen.getByRole("link", { name: "Employee Evaluations" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      screen.getByRole("link", {
        name: "Employee Evaluation Overview",
      }),
    ).not.toHaveAttribute("aria-current");

    expect(activeLinks()).toHaveLength(1);
  });

  it("prefers the longest match on /employee-evaluations/reports", async () => {
    await renderSidebar("/employee-evaluations/reports");
    await expandEvaluationSection();

    expect(
      screen.getByRole("link", { name: "Evaluation Reports" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      screen.getByRole("link", { name: "Employee Evaluations" }),
    ).not.toHaveAttribute("aria-current");
    expect(
      screen.getByRole("link", {
        name: "Employee Evaluation Overview",
      }),
    ).not.toHaveAttribute("aria-current");

    expect(activeLinks()).toHaveLength(1);
  });

  it("does not activate evaluation items for a similar prefix without a path boundary", async () => {
    await renderSidebar("/employee-evaluationsX");
    await expandEvaluationSection();

    expect(
      screen.getByRole("link", {
        name: "Employee Evaluation Overview",
      }),
    ).not.toHaveAttribute("aria-current");
    expect(
      screen.getByRole("link", { name: "Employee Evaluations" }),
    ).not.toHaveAttribute("aria-current");
    expect(
      screen.getByRole("link", { name: "Evaluation Reports" }),
    ).not.toHaveAttribute("aria-current");

    expect(activeLinks()).toHaveLength(0);
  });

  it("keeps the overview inactive for /employee-evaluations/overview-archive while the list owns the route", async () => {
    await renderSidebar("/employee-evaluations/overview-archive");
    await expandEvaluationSection();

    expect(
      screen.getByRole("link", {
        name: "Employee Evaluation Overview",
      }),
    ).not.toHaveAttribute("aria-current");
    expect(
      screen.getByRole("link", { name: "Employee Evaluations" }),
    ).toHaveAttribute("aria-current", "page");

    expect(activeLinks()).toHaveLength(1);
  });

  it("moves the active state when the user clicks a navigation link", async () => {
    await renderSidebar("/dashboard");
    await expandEvaluationSection();

    expect(
      screen.getByRole("link", { name: "Dashboard" }),
    ).toHaveAttribute("aria-current", "page");
    expect(activeLinks()).toHaveLength(1);

    await userEvent.click(
      screen.getByRole("link", {
        name: "Employee Evaluation Overview",
      }),
    );

    await waitFor(() => {
      expect(
        screen.getByRole("link", {
          name: "Employee Evaluation Overview",
        }),
      ).toHaveAttribute("aria-current", "page");
    });
    expect(
      screen.getByRole("link", { name: "Dashboard" }),
    ).not.toHaveAttribute("aria-current");
    expect(activeLinks()).toHaveLength(1);
  });
});
