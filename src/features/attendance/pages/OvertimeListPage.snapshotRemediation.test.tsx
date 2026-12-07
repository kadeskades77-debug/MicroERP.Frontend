import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import { configure } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import type { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

// The list renders its data through chained queries that can exceed the
// default 1s async-util timeout on slow runs.
configure({ asyncUtilTimeout: 5000 });

// Same slow-environment budget as the existing bulk-approval suite.
const TEST_TIMEOUT_MS = 30_000;

import { permissions } from "../../../app/authorization";
import { apiSuccess } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import {
  OvertimeSource,
  OvertimeStatus,
  OvertimeType,
  type OvertimeReportItemDto,
} from "../types/attendance.types";
import { OvertimeListPage } from "./OvertimeListPage";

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

const SELECTED_TEXT = "2 of 2 eligible pending request(s) selected";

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

let listRows: OvertimeReportItemDto[] = [];
let listRequestCount = 0;
let selectionRequestCount = 0;
let createdTokens: string[] = [];
let releasedTokens: string[] = [];

function nextToken(): string {
  return (selectionRequestCount + 1).toString(16).padStart(32, "0");
}

function mockOvertimeList(rows: OvertimeReportItemDto[]): void {
  listRows = rows;
  listRequestCount = 0;
  selectionRequestCount = 0;
  createdTokens = [];
  releasedTokens = [];

  server.use(
    http.get("*/OvertimeReports", () => {
      listRequestCount += 1;

      return HttpResponse.json(
        apiSuccess({
          recordsCount: listRows.length,
          employeesCount: listRows.length,
          totalMinutes: 0,
          totalHours: 0,
          totalAmount: 0,
          paidAmount: 0,
          unpaidAmount: 0,
          overtimes: listRows,
        }),
      );
    }),
    http.post("*/EmployeeOvertimes/approval-selection", () => {
      selectionRequestCount += 1;

      const ids = listRows
        .filter((row) => row.status === OvertimeStatus.Pending)
        .map((row) => row.id);
      const token = nextToken();

      createdTokens.push(token);

      return HttpResponse.json(
        apiSuccess({
          token,
          eligibleCount: ids.length,
          expiresAtUtc: new Date(
            Date.now() + 30 * 60 * 1000,
          ).toISOString(),
          ids,
        }),
      );
    }),
    http.delete("*/EmployeeOvertimes/approval-selection/*", ({ request }) => {
      const token = new URL(request.url).pathname.split("/").pop();

      if (token) {
        releasedTokens.push(token);
      }

      return HttpResponse.json(apiSuccess(null));
    }),
  );
}

async function renderList(): Promise<{
  user: ReturnType<typeof userEvent.setup>;
  queryClient: QueryClient;
}> {
  mockOvertimeList([makeRow(1, "Alice"), makeRow(2, "Bob")]);

  const user = userEvent.setup();
  const { queryClient } = await renderWithProviders(
    <OvertimeListPage mode="pending" />,
    { permissions: BULK_PERMISSIONS },
  );

  return { user, queryClient };
}

async function selectAll(
  user: ReturnType<typeof userEvent.setup>,
): Promise<void> {
  const checkbox = await screen.findByRole(
    "checkbox",
    { name: "Select all overtime requests matching the current filters" },
    { timeout: 5000 },
  );

  await user.click(checkbox);
  await screen.findByText(SELECTED_TEXT);
}

async function confirmBulkApprove(
  user: ReturnType<typeof userEvent.setup>,
): Promise<void> {
  await user.click(
    await screen.findByRole("button", { name: "Approve Selected" }),
  );

  const dialog = await screen.findByRole("dialog");

  await user.click(
    within(dialog).getByRole("button", { name: "Approve" }),
  );
}

function mockBulkApproveFailure(
  message: string,
  status = 400,
): void {
  server.use(
    http.post("*/EmployeeOvertimes/bulk-approve", () =>
      HttpResponse.json(
        { success: false, message, data: null },
        { status },
      ),
    ),
  );
}

describe(
  "OvertimeListPage — snapshot remediation",
  { timeout: TEST_TIMEOUT_MS },
  () => {
    it("clears the snapshot, releases the token and asks for reselection when the token is expired or already used", async () => {
      const { user } = await renderList();
      await selectAll(user);

      mockBulkApproveFailure(
        "Selection expired or was already used. Create a new selection.",
      );

      await confirmBulkApprove(user);

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "The selection expired or was already used. Select All again to refresh it.",
      );

      expect(
        screen.queryByText(/eligible pending request\(s\) selected/),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: "Approve Selected" }),
      ).not.toBeInTheDocument();

      await waitFor(() =>
        expect(releasedTokens).toEqual([createdTokens[0]]),
      );
    });

    it("keeps the snapshot selection when an unrelated HTTP 400 is returned", async () => {
      const { user } = await renderList();
      await selectAll(user);

      mockBulkApproveFailure(
        "Only pending requests can be approved.",
      );

      await confirmBulkApprove(user);

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Only pending requests can be approved.",
      );

      expect(screen.getByText(SELECTED_TEXT)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Approve Selected" }),
      ).toBeInTheDocument();
      expect(releasedTokens).toEqual([]);
    });

    it("surfaces the backend's 5,000-record limit guidance when selection creation fails", async () => {
      const { user } = await renderList();

      server.use(
        http.post(
          "*/EmployeeOvertimes/approval-selection",
          () =>
            HttpResponse.json(
              {
                success: false,
                message:
                  "The selection exceeds 5,000 pending overtime requests. Narrow the filters and try again.",
                data: null,
              },
              { status: 400 },
            ),
        ),
      );

      const checkbox = await screen.findByRole(
        "checkbox",
        {
          name:
            "Select all overtime requests matching the current filters",
        },
        { timeout: 5000 },
      );
      await user.click(checkbox);

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Narrow the filters and try again.",
      );

      expect(
        screen.queryByText(/eligible pending request\(s\) selected/),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: "Approve Selected" }),
      ).not.toBeInTheDocument();
    });

    it("preserves the snapshot selection across a list refetch", async () => {
      const { user, queryClient } = await renderList();
      await selectAll(user);

      expect(listRequestCount).toBe(1);

      // The captured membership must not change when the visible page does.
      listRows = [makeRow(1, "Alice")];
      await queryClient.refetchQueries({ queryType: "active" });

      await waitFor(() =>
        expect(listRequestCount).toBeGreaterThanOrEqual(2),
      );

      expect(screen.getByText(SELECTED_TEXT)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Approve Selected" }),
      ).toBeInTheDocument();
      expect(screen.queryByText("Bob")).not.toBeInTheDocument();
      await waitFor(() => expect(releasedTokens).toEqual([]));
    });

    it("resets the selection and releases the token on filter Apply and Clear", async () => {
      const { user } = await renderList();
      await selectAll(user);

      await user.click(
        await screen.findByRole("button", { name: "Apply" }),
      );

      await waitFor(() =>
        expect(releasedTokens).toEqual([createdTokens[0]]),
      );
      expect(
        screen.queryByText(/eligible pending request\(s\) selected/),
      ).not.toBeInTheDocument();

      await selectAll(user);

      // The filter bar's Clear renders before the selection banner's Clear.
      const clearButtons = await screen.findAllByRole("button", {
        name: "Clear",
      });
      await user.click(clearButtons[0]);

      await waitFor(() =>
        expect(releasedTokens).toHaveLength(2),
      );
      expect(
        screen.queryByText(/eligible pending request\(s\) selected/),
      ).not.toBeInTheDocument();
    });
  },
);
