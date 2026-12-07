import { http, HttpResponse } from "msw";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { configure } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

// The list renders its data through chained queries that can exceed the
// default 1s async-util timeout on slow runs.
configure({ asyncUtilTimeout: 5000 });

// This environment can be heavily loaded (a single render routinely takes
// several seconds), so the default 5s per-test budget is too tight for the
// interaction-heavy bulk-approval flow.
const TEST_TIMEOUT_MS = 30_000;

import { permissions } from "../../../app/authorization";
import { apiSuccess } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import {
  OvertimeSource,
  OvertimeStatus,
  OvertimeType,
  type BulkApproveOvertimeDto,
  type OvertimeReportItemDto,
} from "../types/attendance.types";
import { OvertimeListPage } from "./OvertimeListPage";

// jsdom has no IntersectionObserver / ResizeObserver; TableRegion's
// sticky horizontal scrollbar uses both on mount (same approach as the
// LeaveListPage test).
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

const BULK_PERMISSIONS = [
  permissions.overtime.view,
  permissions.overtime.approvalApprove,
];

function makeRow(id: number, employeeName: string): OvertimeReportItemDto {
  return {
    id,
    employeeId: 100 + id,
    employeeName,
    department: "Operations",
    departmentAr: "العمليات",
    startDateTime: "2026-11-02T08:00:00",
    endDateTime: "2026-11-02T10:00:00",
    totalMinutes: 120,
    totalHours: 2,
    hourlyRate: 50,
    multiplier: 1.5,
    amount: 150,
    type: OvertimeType.Normal,
    status: OvertimeStatus.Pending,
    source: OvertimeSource.Manual,
    reason: null,
    isPaid: false,
  };
}

function mockOvertimeList(rows: OvertimeReportItemDto[]): void {
  server.use(
    http.get("*/OvertimeReports", () =>
      HttpResponse.json(
        apiSuccess({
          recordsCount: rows.length,
          employeesCount: rows.length,
          totalMinutes: 0,
          totalHours: 0,
          totalAmount: 0,
          paidAmount: 0,
          unpaidAmount: 0,
          overtimes: rows,
        }),
      ),
    ),
    // Snapshot Select All now captures the pending IDs server-side.
    http.post("*/EmployeeOvertimes/approval-selection", () => {
      const ids = rows
        .filter((row) => row.status === OvertimeStatus.Pending)
        .map((row) => row.id);

      return HttpResponse.json(
        apiSuccess({
          token: "a".repeat(32),
          eligibleCount: ids.length,
          expiresAtUtc: new Date(
            Date.now() + 30 * 60 * 1000,
          ).toISOString(),
          ids,
        }),
      );
    }),
    http.delete("*/EmployeeOvertimes/approval-selection/*", () =>
      HttpResponse.json(apiSuccess(null)),
    ),
  );
}

type BulkMode = "hold" | "succeed" | "fail";

let bulkRequestCount = 0;
let releaseBulkRequest: (() => void) | null = null;
let lastBulkBody: BulkApproveOvertimeDto | null = null;

function mockBulkApprove(mode: BulkMode): {
  requestCount: () => number;
  release: () => void;
} {
  bulkRequestCount = 0;
  releaseBulkRequest = null;
  server.use(
    http.post("*/EmployeeOvertimes/bulk-approve", async () => {
      bulkRequestCount += 1;
      if (mode === "hold") {
        await new Promise<void>((resolve) => {
          releaseBulkRequest = resolve;
        });
      }
      if (mode === "fail") {
        return HttpResponse.json({ message: "boom" }, { status: 500 });
      }
      return HttpResponse.json(
        apiSuccess({
          totalRequested: 2,
          approvedCount: 2,
          skippedCount: 0,
          approved: [],
          skipped: [],
        }),
      );
    }),
  );
  return {
    requestCount: () => bulkRequestCount,
    release: () => releaseBulkRequest?.(),
  };
}

type TestUser = ReturnType<typeof userEvent.setup>;

function mockBulkApproveCapture(): {
  body: () => BulkApproveOvertimeDto | null;
} {
  lastBulkBody = null;
  server.use(
    http.post("*/EmployeeOvertimes/bulk-approve", async ({ request }) => {
      lastBulkBody = (await request.json()) as BulkApproveOvertimeDto;

      return HttpResponse.json(
        apiSuccess({
          totalRequested: 1,
          approvedCount: 1,
          skippedCount: 0,
          approved: [],
          skipped: [],
        }),
      );
    }),
  );

  return { body: () => lastBulkBody };
}

async function renderPendingList(
  options: { language?: "en" | "ar" } = {},
): Promise<{ user: TestUser }> {
  mockOvertimeList([makeRow(1, "Alice"), makeRow(2, "Bob")]);
  const user = userEvent.setup();
  await renderWithProviders(<OvertimeListPage mode="pending" />, {
    permissions: BULK_PERMISSIONS,
    ...options,
  });
  return { user };
}

async function selectRowByName(
  user: TestUser,
  employeeName: string,
): Promise<void> {
  const checkbox = await screen.findByRole(
    "checkbox",
    { name: new RegExp(employeeName) },
    { timeout: 5000 },
  );
  await user.click(checkbox);
}

function buttonProgressbar(button: HTMLElement): HTMLElement | null {
  return within(button).queryByRole("progressbar", { hidden: true });
}

describe(
  "OvertimeListPage — Approve Selected loading feedback",
  { timeout: TEST_TIMEOUT_MS },
  () => {
  it("shows the spinner, Approving... label and disabled state the moment Approve Selected is clicked", async () => {
    const { user } = await renderPendingList();
    await selectRowByName(user, "Alice");

    const approveButton = await screen.findByRole("button", {
      name: "Approve Selected",
    });
    await user.click(approveButton);

    expect(approveButton).toBeDisabled();
    expect(approveButton).toHaveAttribute("aria-busy", "true");
    expect(approveButton).toHaveTextContent("Approving...");
    expect(buttonProgressbar(approveButton)).toBeInTheDocument();
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("keeps loading until the request finishes and blocks duplicate bulk-approval requests", async () => {
    const { user } = await renderPendingList();
    await selectRowByName(user, "Alice");
    const bulk = mockBulkApprove("hold");

    const approveButton = await screen.findByRole("button", {
      name: "Approve Selected",
    });
    await user.click(approveButton);
    // The button is disabled immediately after the first click; dispatch the
    // duplicate click directly to assert it cannot enqueue a second request.
    fireEvent.click(approveButton);

    const dialog = await screen.findByRole("dialog");
    const confirmButton = within(dialog).getByRole("button", {
      name: "Approve",
    });
    await user.click(confirmButton);
    await waitFor(() => expect(bulk.requestCount()).toBe(1));
    fireEvent.click(confirmButton);
    expect(bulk.requestCount()).toBe(1);

    expect(approveButton).toBeDisabled();
    expect(approveButton).toHaveAttribute("aria-busy", "true");
    expect(approveButton).toHaveTextContent("Approving...");
    expect(buttonProgressbar(approveButton)).toBeInTheDocument();

    bulk.release();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "2 overtime request(s) approved, 0 skipped.",
    );
    expect(screen.queryByText("Approving...")).not.toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("restores the button after a failure and preserves the existing error feedback", async () => {
    const { user } = await renderPendingList();
    await selectRowByName(user, "Alice");
    mockBulkApprove("fail");

    const approveButton = await screen.findByRole("button", {
      name: "Approve Selected",
    });
    await user.click(approveButton);

    const dialog = await screen.findByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: "Approve" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Something went wrong. Please try again.",
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(approveButton).toBeEnabled();
    expect(approveButton).toHaveTextContent("Approve Selected");
    expect(approveButton).not.toHaveAttribute("aria-busy", "true");
    expect(buttonProgressbar(approveButton)).not.toBeInTheDocument();
    expect(screen.getByText("1 selected")).toBeInTheDocument();
  });

  it("returns the button to its normal state when the confirmation is cancelled", async () => {
    const { user } = await renderPendingList();
    await selectRowByName(user, "Alice");
    const bulk = mockBulkApprove("succeed");

    const approveButton = await screen.findByRole("button", {
      name: "Approve Selected",
    });
    await user.click(approveButton);
    expect(approveButton).toHaveTextContent("Approving...");

    const dialog = await screen.findByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: "Cancel" }),
    );

    expect(approveButton).toBeEnabled();
    expect(approveButton).toHaveTextContent("Approve Selected");
    expect(approveButton).not.toHaveAttribute("aria-busy", "true");
    expect(buttonProgressbar(approveButton)).not.toBeInTheDocument();
    expect(bulk.requestCount()).toBe(0);
    expect(screen.getAllByText("1 selected").length).toBeGreaterThan(0);
  });

  it("shows the Arabic Approving label while the bulk approval runs", async () => {
    const { user } = await renderPendingList({ language: "ar" });
    await selectRowByName(user, "Alice");

    const approveButton = await screen.findByRole("button", {
      name: "الموافقة على المحدد",
    });
    await user.click(approveButton);

    expect(approveButton).toHaveTextContent("جارٍ اعتماد السجلات...");
    expect(approveButton).toBeDisabled();
    expect(approveButton).toHaveAttribute("aria-busy", "true");
    expect(buttonProgressbar(approveButton)).toBeInTheDocument();
  });

  it("captures every matching pending row when Select All runs", async () => {
    const { user } = await renderPendingList();

    const selectAll = await screen.findByRole(
      "checkbox",
      { name: "Select all overtime requests matching the current filters" },
      { timeout: 5000 },
    );
    await user.click(selectAll);

    expect(
      await screen.findByText("2 of 2 eligible pending request(s) selected"),
    ).toBeInTheDocument();

    await user.click(selectAll);
    expect(
      screen.queryByText(/eligible pending request/),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Approve Selected" }),
    ).not.toBeInTheDocument();
  });

  it("sends the snapshot token and only the excluded ids when approving", async () => {
    const { user } = await renderPendingList();

    const selectAll = await screen.findByRole(
      "checkbox",
      { name: "Select all overtime requests matching the current filters" },
      { timeout: 5000 },
    );
    await user.click(selectAll);

    expect(
      await screen.findByText("2 of 2 eligible pending request(s) selected"),
    ).toBeInTheDocument();

    // Unchecking a captured row becomes an exclusion, not an explicit id.
    await user.click(
      await screen.findByRole("checkbox", { name: /Bob/ }),
    );

    expect(
      await screen.findByText("1 of 2 eligible pending request(s) selected"),
    ).toBeInTheDocument();
    expect(screen.getByText("1 excluded")).toBeInTheDocument();

    const capture = mockBulkApproveCapture();

    await user.click(
      await screen.findByRole("button", { name: "Approve Selected" }),
    );

    const dialog = await screen.findByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: "Approve" }),
    );

    await waitFor(() => expect(capture.body()).not.toBeNull());

    const body = capture.body()!;
    expect(body.selectionToken).toBe("a".repeat(32));
    expect(body.excludedIds).toEqual([2]);
    expect(body.ids).toBeUndefined();
  });
  },
);
