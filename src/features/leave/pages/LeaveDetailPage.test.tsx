import { http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import { configure } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Route, Routes } from "react-router-dom";

// The detail page chains three queries (leave, employee id, balance);
// give async finds headroom on slow runs.
configure({ asyncUtilTimeout: 5000 });

import { permissions } from "../../../app/authorization";
import { apiSuccess } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import type { LeaveDto } from "../types/leave.types";
import { LeaveDetailPage } from "./LeaveDetailPage";

const LEAVE_ID = 7;
const MY_ID = 99;

/** UTC date-only string shifted by whole days — matches the page's own
 * `new Date().toISOString().split("T")[0]` convention. */
function daysFromToday(offsetDays: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().split("T")[0];
}

function makeLeave(overrides: Partial<LeaveDto> = {}): LeaveDto {
  return {
    id: LEAVE_ID,
    employeeId: 7,
    employeeName: "Sarah Example",
    leaveTypeId: 1,
    leaveType: "Annual",
    startDate: daysFromToday(2),
    endDate: daysFromToday(6),
    totalDays: 3,
    sickDays: 0,
    emergencyDays: 0,
    unpaidDays: 0,
    statusId: 1,
    status: "Pending",
    reason: "Family trip",
    rejectionReason: null,
    hasWarning: false,
    warningMessage: null,
    approvedOn: null,
    rejectedOn: null,
    approvedByUserName: null,
    rejectedByUserName: null,
    ...overrides,
  };
}

function mockDetail(leave: LeaveDto): void {
  server.use(
    http.get("*/Employee/me", () =>
      HttpResponse.json(
        apiSuccess({ id: MY_ID, userId: "user-99", fullName: "Current User" }),
      ),
    ),
    http.get(`*/employee-leaves/${LEAVE_ID}`, () =>
      HttpResponse.json(apiSuccess(leave)),
    ),
    http.get(`*/employees/${leave.employeeId}/leave-balances`, () =>
      HttpResponse.json(apiSuccess([])),
    ),
    http.get(`*/LeaveAttachments/employee-leave/${LEAVE_ID}`, () =>
      HttpResponse.json(apiSuccess([])),
    ),
  );
}

const ALL_APPROVAL_PERMISSIONS = [
  permissions.employeeLeave.view,
  permissions.employeeLeave.approvalApprove,
  permissions.employeeLeave.approvalReject,
];

async function renderDetail(
  leave: LeaveDto,
  permissionList: string[] = ALL_APPROVAL_PERMISSIONS,
  options: { language?: "en" | "ar" } = {},
) {
  mockDetail(leave);
  return renderWithProviders(
    <Routes>
      <Route path="/leave-requests/:id" element={<LeaveDetailPage />} />
    </Routes>,
    {
      route: `/leave-requests/${LEAVE_ID}`,
      permissions: permissionList,
      ...options,
    },
  );
}

describe("LeaveDetailPage — expired / already-started pending requests", () => {
  it("expired pending: danger badge, ended explanation alert, Approve disabled, Reject kept", async () => {
    await renderDetail(
      makeLeave({ startDate: daysFromToday(-5), endDate: daysFromToday(-1) }),
    );

    const badge = await screen.findByText("Cannot Approve");
    expect(badge.closest(".MuiChip-root")).toHaveClass("MuiChip-colorError");
    expect(screen.getByText("Pending")).toBeInTheDocument();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "The leave period has ended, so approval is not allowed.",
    );

    expect(screen.getByRole("button", { name: "Approve" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Reject" })).toBeEnabled();
  });

  it("started pending (start yesterday, end in the future): badge, started explanation, Approve disabled", async () => {
    await renderDetail(
      makeLeave({ startDate: daysFromToday(-1), endDate: daysFromToday(4) }),
    );

    expect(await screen.findByText("Cannot Approve")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "The leave period has already started, so approval is not allowed.",
    );
    expect(screen.getByRole("button", { name: "Approve" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Reject" })).toBeEnabled();
  });

  it("same-day pending (start and end today): no badge or warning alert, Approve enabled", async () => {
    await renderDetail(
      makeLeave({ startDate: daysFromToday(0), endDate: daysFromToday(0) }),
    );

    expect(await screen.findByRole("button", { name: "Approve" })).toBeEnabled();
    expect(screen.queryByText("Cannot Approve")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reject" })).toBeEnabled();
  });

  it("future pending: Approve and Reject remain available with existing appearance", async () => {
    await renderDetail(makeLeave());

    expect(await screen.findByRole("button", { name: "Approve" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Reject" })).toBeEnabled();
    expect(screen.queryByText("Cannot Approve")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByText("Pending")).toBeInTheDocument();
  });

  it("Reject respects its existing permission: hidden without approvalReject", async () => {
    await renderDetail(makeLeave(), [
      permissions.employeeLeave.view,
      permissions.employeeLeave.approvalApprove,
    ]);

    expect(await screen.findByRole("button", { name: "Approve" })).toBeEnabled();
    expect(
      screen.queryByRole("button", { name: "Reject" }),
    ).not.toBeInTheDocument();
  });

  it("expired pending in Arabic: badge and explanation use the AR strings", async () => {
    await renderDetail(
      makeLeave({ startDate: daysFromToday(-5), endDate: daysFromToday(-1) }),
      ALL_APPROVAL_PERMISSIONS,
      { language: "ar" },
    );

    expect(await screen.findByText("لا يمكن اعتماده")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "انتهت فترة الإجازة، ولا يُسمح بالاعتماد.",
    );
  });

  it("disabled Approve carries a tooltip explaining the ended period", async () => {
    await renderDetail(
      makeLeave({ startDate: daysFromToday(-5), endDate: daysFromToday(-1) }),
    );

    const approve = await screen.findByRole("button", { name: "Approve" });
    const user = userEvent.setup();
    await user.hover(approve.parentElement ?? approve);

    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "The leave period has ended, so approval is not allowed.",
    );
  });
});
