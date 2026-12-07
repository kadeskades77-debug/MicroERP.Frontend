import { http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import { configure } from "@testing-library/dom";
import { describe, expect, it } from "vitest";

// TableRegion's sticky horizontal scrollbar needs IntersectionObserver /
// ResizeObserver; give async finds headroom on slow runs.
configure({ asyncUtilTimeout: 5000 });

import { permissions } from "../../../app/authorization";
import { apiSuccess } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import { LeavePoliciesPage } from "./LeavePoliciesPage";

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

interface WirePolicy {
  id: number;
  leaveTypeId: number;
  leaveType: number;
  leaveTypeName: string;
  daysPerMonth: number;
  maximumDaysPerYear: number;
  maximumDaysPerRequest: number;
  allowNegativeBalance: boolean;
  maxNegativeDays: number;
  requiresBalance: boolean;
  isActive: boolean;
}

function makePolicy(
  id: number,
  leaveTypeName: string,
  overrides: Partial<WirePolicy> = {},
): WirePolicy {
  return {
    id,
    leaveTypeId: id,
    leaveType: id,
    leaveTypeName,
    daysPerMonth: 0,
    maximumDaysPerYear: 0,
    maximumDaysPerRequest: 0,
    allowNegativeBalance: false,
    maxNegativeDays: 0,
    requiresBalance: false,
    isActive: true,
    ...overrides,
  };
}

// Deliberately shuffled API order so row order proves the Details
// table's own ordering (special first, descending, remainder untouched).
const SHUFFLED_POLICIES: WirePolicy[] = [
  makePolicy(1, "Annual", {
    daysPerMonth: 2.5,
    maximumDaysPerYear: 30,
    allowNegativeBalance: true,
    maxNegativeDays: 10,
    requiresBalance: true,
  }),
  makePolicy(5, "Maternity", { maximumDaysPerRequest: 45 }),
  makePolicy(2, "Sick", {
    daysPerMonth: 2,
    maximumDaysPerYear: 22,
    requiresBalance: true,
  }),
  makePolicy(9, "Marriage", { maximumDaysPerRequest: 3 }),
  makePolicy(3, "Emergency", {
    maximumDaysPerYear: 10,
    requiresBalance: true,
  }),
  makePolicy(6, "Paternity", { maximumDaysPerRequest: 3 }),
  makePolicy(4, "Unpaid"),
  makePolicy(7, "Bereavement (First Degree)", {
    maximumDaysPerRequest: 3,
  }),
  makePolicy(8, "Bereavement (Second Degree)", {
    maximumDaysPerRequest: 2,
  }),
];

const POLICY_PERMISSIONS = [
  permissions.leavePolicy.view,
  permissions.leavePolicy.create,
  permissions.leavePolicy.update,
  permissions.leavePolicy.delete,
];

async function renderPolicies(options: { language?: "en" | "ar" } = {}) {
  server.use(
    http.get("*/leave-policies", () =>
      HttpResponse.json(apiSuccess(SHUFFLED_POLICIES)),
    ),
  );

  const result = await renderWithProviders(<LeavePoliciesPage />, {
    permissions: POLICY_PERMISSIONS,
    ...options,
  });

  // The loading skeleton table is aria-hidden; wait for the real table.
  await screen.findByRole("table");

  return result;
}

/** Body rows only (first role="row" is the header). */
function getRows(): HTMLElement[] {
  return screen.getAllByRole("row").slice(1);
}

function cellText(row: HTMLElement, column: number): string {
  return (row as HTMLTableRowElement).cells[column]?.textContent?.trim() ?? "";
}

// Column indexes in the Details table:
// 0 leave type, 1 days per month, 2 max days per year,
// 3 maximum days per request, 4 allow negative balance,
// 5 max negative days, 6 requires balance, 7 status, 8 actions.
const MAX_DAYS_PER_YEAR_COL = 2;
const MAX_DAYS_PER_REQUEST_COL = 3;

describe("LeavePoliciesPage — Details table", () => {
  it("shows Special Leave types first, descending, with other leave types keeping their existing order", async () => {
    await renderPolicies();

    const labels = getRows().map((row) => cellText(row, 0));

    expect(labels).toEqual([
      "Marriage",
      "Bereavement (Second Degree)",
      "Bereavement (First Degree)",
      "Paternity",
      "Maternity",
      "Annual",
      "Sick",
      "Emergency",
      "Unpaid",
    ]);
  });

  it("displays — instead of 0 in Max Days per Year for Special Leave types", async () => {
    await renderPolicies();

    const rows = getRows();

    // Special Leave rows all carry MaxDaysPerYear = 0 in the payload.
    for (const row of rows.slice(0, 5)) {
      expect(cellText(row, MAX_DAYS_PER_YEAR_COL)).toBe("—");
    }
  });

  it("keeps the existing Max Days per Year values for other leave types", async () => {
    await renderPolicies();

    const rows = getRows();

    expect(cellText(rows[5], MAX_DAYS_PER_YEAR_COL)).toBe("30"); // Annual
    expect(cellText(rows[6], MAX_DAYS_PER_YEAR_COL)).toBe("22"); // Sick
    expect(cellText(rows[7], MAX_DAYS_PER_YEAR_COL)).toBe("10"); // Emergency
    expect(cellText(rows[8], MAX_DAYS_PER_YEAR_COL)).toBe("0"); // Unpaid
  });

  it("shows the Maximum Days per Request column with actual values for every leave type", async () => {
    await renderPolicies();

    expect(
      screen.getByText("Maximum Days per Request"),
    ).toBeInTheDocument();

    const rows = getRows();

    // Special Leave types: actual per-request caps stay visible.
    expect(cellText(rows[0], MAX_DAYS_PER_REQUEST_COL)).toBe("3"); // Marriage
    expect(cellText(rows[1], MAX_DAYS_PER_REQUEST_COL)).toBe("2"); // 2nd
    expect(cellText(rows[2], MAX_DAYS_PER_REQUEST_COL)).toBe("3"); // 1st
    expect(cellText(rows[3], MAX_DAYS_PER_REQUEST_COL)).toBe("3"); // Paternity
    expect(cellText(rows[4], MAX_DAYS_PER_REQUEST_COL)).toBe("45"); // Maternity

    // Other leave types keep their stored values (not hidden).
    expect(cellText(rows[5], MAX_DAYS_PER_REQUEST_COL)).toBe("0"); // Annual
    expect(cellText(rows[6], MAX_DAYS_PER_REQUEST_COL)).toBe("0"); // Sick
    expect(cellText(rows[7], MAX_DAYS_PER_REQUEST_COL)).toBe("0"); // Emergency
    expect(cellText(rows[8], MAX_DAYS_PER_REQUEST_COL)).toBe("0"); // Unpaid
  });

  it("renders the Arabic Maximum Days per Request header", async () => {
    await renderPolicies({ language: "ar" });

    expect(
      screen.getByText("الحد الأقصى للأيام لكل طلب"),
    ).toBeInTheDocument();
  });
});
