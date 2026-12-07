import { http, HttpResponse } from "msw";
import { screen, within } from "@testing-library/react";
import { configure } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

// Two chained queries (employee id, then leaves) can exceed the default
// 1s async-util timeout on slow runs.
configure({ asyncUtilTimeout: 5000 });

import { permissions } from "../../../app/authorization";
import { apiSuccess } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import type { LeaveListDto } from "../types/leave.types";
import { LeaveListPage } from "./LeaveListPage";

// jsdom has no IntersectionObserver / ResizeObserver; TableRegion's
// sticky horizontal scrollbar uses both on mount (same approach as the
// ResizeObserver mock in EmployeeEvaluationOverviewPage.test.tsx).
class IntersectionObserverMock {
  root = null;
  rootMargin = "";
  thresholds: number[] = [];
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}
globalThis.IntersectionObserver =
  IntersectionObserverMock as unknown as typeof IntersectionObserver;

class ResizeObserverMock {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver =
  ResizeObserverMock as unknown as typeof ResizeObserver;

const MY_ID = 99;

/** UTC date-only string shifted by whole days — matches the page's own
 * `new Date().toISOString().split("T")[0]` convention. */
function daysFromToday(offsetDays: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().split("T")[0];
}

function makeRow(
  id: number,
  employeeName: string,
  startDate: string,
  endDate: string,
): LeaveListDto {
  return {
    id,
    employeeId: 7,
    employeeName,
    leaveTypeId: 1,
    leaveType: "Annual",
    startDate,
    endDate,
    totalDays: 3,
    statusId: 1,
    status: "Pending",
  };
}

function mockList(rows: LeaveListDto[]): void {
  server.use(
    http.get("*/Employee/me", () =>
      HttpResponse.json(
        apiSuccess({ id: MY_ID, userId: "user-99", fullName: "Current User" }),
      ),
    ),
    http.get(`*/employees/${MY_ID}/leaves`, () =>
      HttpResponse.json(apiSuccess(rows)),
    ),
  );
}

const APPROVAL_PERMISSIONS = [
  permissions.employeeLeave.view,
  permissions.employeeLeave.approvalApprove,
];

async function renderList(
  rows: LeaveListDto[],
  options: { language?: "en" | "ar" } = {},
) {
  mockList(rows);
  return renderWithProviders(<LeaveListPage />, {
    permissions: APPROVAL_PERMISSIONS,
    ...options,
  });
}

async function getRow(employeeName: string): Promise<HTMLElement> {
  // Two chained queries (employee id, then leaves) can exceed the
  // default 1s async-util timeout on slow runs.
  const cell = await screen.findByText(employeeName, {}, { timeout: 5000 });
  const row = cell.closest("tr");
  if (!row) throw new Error(`no table row found for ${employeeName}`);
  return row;
}

describe("LeaveListPage — expired / already-started pending requests", () => {
  it("expired pending row keeps the Pending badge, adds the Cannot Approve danger badge, and disables Approve", async () => {
    await renderList([
      makeRow(1, "Expired Alice", daysFromToday(-5), daysFromToday(-1)),
    ]);

    const row = await getRow("Expired Alice");
    expect(within(row).getByText("Pending")).toBeInTheDocument();

    const badge = within(row).getByText("Cannot Approve");
    expect(badge).toBeInTheDocument();
    expect(badge.closest(".MuiChip-root")).toHaveClass("MuiChip-colorError");

    expect(
      within(row).getByRole("button", { name: "Approve" }),
    ).toBeDisabled();
  });

  it("already-started pending row (start yesterday, end in the future) shows the badge and disables Approve", async () => {
    await renderList([
      makeRow(2, "Started Bob", daysFromToday(-1), daysFromToday(4)),
    ]);

    const row = await getRow("Started Bob");
    expect(within(row).getByText("Cannot Approve")).toBeInTheDocument();
    expect(
      within(row).getByRole("button", { name: "Approve" }),
    ).toBeDisabled();
  });

  it("same-day pending row (start and end today) is not blocked: no badge, Approve enabled", async () => {
    await renderList([
      makeRow(3, "Today Carol", daysFromToday(0), daysFromToday(0)),
    ]);

    const row = await getRow("Today Carol");
    expect(within(row).queryByText("Cannot Approve")).not.toBeInTheDocument();
    expect(within(row).getByText("Pending")).toBeInTheDocument();
    expect(
      within(row).getByRole("button", { name: "Approve" }),
    ).toBeEnabled();
  });

  it("future pending row keeps its existing look and enabled Approve", async () => {
    await renderList([
      makeRow(4, "Future Dave", daysFromToday(2), daysFromToday(6)),
    ]);

    const row = await getRow("Future Dave");
    expect(within(row).queryByText("Cannot Approve")).not.toBeInTheDocument();
    expect(within(row).getByText("Pending")).toBeInTheDocument();
    expect(
      within(row).getByRole("button", { name: "Approve" }),
    ).toBeEnabled();
  });

  it("blocked rows carry a subtle danger-tinted background distinct from normal rows", async () => {
    await renderList([
      makeRow(5, "Expired Eve", daysFromToday(-9), daysFromToday(-2)),
      makeRow(6, "Future Frank", daysFromToday(3), daysFromToday(7)),
    ]);

    const blockedBg = getComputedStyle(
      await getRow("Expired Eve"),
    ).backgroundColor;
    const normalBg = getComputedStyle(await getRow("Future Frank"))
      .backgroundColor;

    expect(blockedBg).not.toBe("");
    expect(blockedBg).not.toBe("rgba(0, 0, 0, 0)");
    expect(blockedBg).not.toBe(normalBg);
  });

  it("keeps the danger tint readable in dark mode", async () => {
    localStorage.setItem("appThemeMode", "dark");

    await renderList([
      makeRow(7, "Expired Grace", daysFromToday(-4), daysFromToday(-1)),
      makeRow(8, "Future Heidi", daysFromToday(1), daysFromToday(3)),
    ]);

    const blockedBg = getComputedStyle(
      await getRow("Expired Grace"),
    ).backgroundColor;
    const normalBg = getComputedStyle(await getRow("Future Heidi"))
      .backgroundColor;

    expect(blockedBg).not.toBe("");
    expect(blockedBg).not.toBe("rgba(0, 0, 0, 0)");
    expect(blockedBg).not.toBe(normalBg);
  });

  it("disabled Approve carries a tooltip explaining why approval is unavailable", async () => {
    await renderList([
      makeRow(9, "Expired Ivan", daysFromToday(-6), daysFromToday(-1)),
    ]);

    const row = await getRow("Expired Ivan");
    const approve = within(row).getByRole("button", { name: "Approve" });
    const user = userEvent.setup();
    await user.hover(approve.parentElement ?? approve);

    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "The leave period has ended, so approval is not allowed.",
    );
  });

  it("renders the Arabic badge label when the language is Arabic", async () => {
    await renderList(
      [makeRow(10, "Expired Jana", daysFromToday(-3), daysFromToday(-1))],
      { language: "ar" },
    );

    const row = await getRow("Expired Jana");
    expect(within(row).getByText("لا يمكن اعتماده")).toBeInTheDocument();
    expect(within(row).getByText("قيد الانتظار")).toBeInTheDocument();
  });
});
