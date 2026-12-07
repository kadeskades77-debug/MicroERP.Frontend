import { http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import { configure } from "@testing-library/dom";
import { describe, expect, it } from "vitest";

// TableRegion's sticky horizontal scrollbar needs IntersectionObserver /
// ResizeObserver; give async finds headroom on slow runs.
configure({ asyncUtilTimeout: 5000 });

import { permissions } from "../../../app/authorization";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import type { SpecialLeaveDto } from "../types/specialLeave.types";
import { SpecialLeaveListPage } from "./SpecialLeaveListPage";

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

function makeLeave(
  id: number,
  employeeName: string,
  startDate: string,
): SpecialLeaveDto {
  return {
    id,
    employeeId: 7,
    employeeName,
    typeId: 7,
    type: "BereavementFirstDegree",
    startDate,
    endDate: startDate,
    totalDays: 1,
    statusId: 1,
    status: "Pending",
    reason: "fixture",
    attachmentPath: null,
    rejectionReason: null,
    approvedByUserName: null,
    approvedOn: null,
    rejectedByUserName: null,
    rejectedOn: null,
  };
}

// Deliberately unsorted payload — the Details view must order it.
const UNSORTED_LEAVES: SpecialLeaveDto[] = [
  makeLeave(1, "Oldest Otto", "2026-01-10"),
  makeLeave(2, "Newest Nina", "2026-06-05"),
  makeLeave(3, "Middle Mona", "2026-03-20"),
];

async function renderSpecialLeaves(rows: SpecialLeaveDto[]) {
  // The endpoint returns a bare array (no ApiResult envelope).
  server.use(
    http.get("*/special-leaves", () => HttpResponse.json(rows)),
  );

  const result = await renderWithProviders(<SpecialLeaveListPage />, {
    permissions: [permissions.employeeLeave.specialLeaveView],
  });

  // The loading skeleton table is aria-hidden; wait for the real table.
  await screen.findByRole("table");

  return result;
}

function getRowEmployeeNames(): string[] {
  // First body row is preceded by the header row.
  return screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => (row as HTMLTableRowElement).cells[0]?.textContent?.trim());
}

describe("SpecialLeaveListPage — Details ordering", () => {
  it("shows the newest request first (descending by request start date)", async () => {
    await renderSpecialLeaves(UNSORTED_LEAVES);

    expect(getRowEmployeeNames()).toEqual([
      "Newest Nina",
      "Middle Mona",
      "Oldest Otto",
    ]);
  });

  it("keeps equal start dates deterministic — newest (highest id) first", async () => {
    await renderSpecialLeaves([
      makeLeave(10, "Tie Alpha", "2026-05-01"),
      makeLeave(11, "Tie Bravo", "2026-05-01"),
      makeLeave(9, "Tie Charlie", "2026-05-01"),
    ]);

    expect(getRowEmployeeNames()).toEqual([
      "Tie Bravo",
      "Tie Alpha",
      "Tie Charlie",
    ]);
  });
});
