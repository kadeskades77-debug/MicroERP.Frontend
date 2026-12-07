import { http, HttpResponse } from "msw";
import {
  fireEvent,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { permissions } from "../../../app/authorization";
import { apiSuccess } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import type { AttendanceDto } from "../types/attendance.types";
import { CreateAttendanceCorrectionPage } from "./CreateAttendanceCorrectionPage";

const BACKEND_MESSAGE =
  "Attendance record already has a pending correction";
const NETWORK_MESSAGE =
  "Cannot reach the server. Check your connection and try again.";
const GENERIC_CREATE_ERROR = "Failed to create attendance correction.";

const ATTENDANCE_RECORD: AttendanceDto = {
  id: 11,
  employeeId: 5,
  employeeName: "Jane Doe",
  departmentName: "Engineering",
  checkIn: null,
  checkOut: null,
  status: 1,
  date: "2026-12-08",
  createdOn: "2026-12-08T08:00:00Z",
  expectedMinutes: 480,
  workedMinutes: 0,
  lateMinutes: 0,
  earlyLeaveMinutes: 0,
  lostTimeMinutes: 0,
};

function attendanceListResponse() {
  return apiSuccess({
    items: [ATTENDANCE_RECORD],
    pageNumber: 1,
    pageSize: 20,
    totalCount: 1,
    totalPages: 1,
  });
}

function renderPage() {
  return renderWithProviders(<CreateAttendanceCorrectionPage />, {
    permissions: [permissions.attendance.correctionCreate],
  });
}

async function selectAttendanceRecord() {
  await waitFor(() => {
    const [recordSelect] = screen.getAllByRole("combobox");
    expect(recordSelect).not.toBeDisabled();
  });

  const [recordSelect] = screen.getAllByRole("combobox");
  await userEvent.click(recordSelect);

  const options = await screen.findAllByRole("option");
  await userEvent.click(options[0]);
}

async function fillAndSubmit() {
  fireEvent.change(screen.getByLabelText("New Check In"), {
    target: { value: "09:00" },
  });
  fireEvent.change(screen.getByLabelText("New Check Out"), {
    target: { value: "17:00" },
  });
  fireEvent.change(screen.getByLabelText("Reason"), {
    target: { value: "Correcting a missing punch." },
  });

  await userEvent.click(
    screen.getByRole("button", { name: "Create" }),
  );
}

async function expectAlertContaining(message: string) {
  await waitFor(() => {
    const alerts = screen
      .getAllByRole("alert")
      .map((alert) => alert.textContent)
      .join(" ");

    expect(alerts).toContain(message);
  });
}

describe("CreateAttendanceCorrectionPage — create error message", () => {
  it("shows the backend business message when the API rejects the request", async () => {
    server.use(
      http.get("*/hr/attendance", () =>
        HttpResponse.json(attendanceListResponse()),
      ),
      http.post("*/attendance-corrections", () =>
        HttpResponse.json(
          { success: false, message: BACKEND_MESSAGE, data: null },
          { status: 400 },
        ),
      ),
    );

    await renderPage();

    await selectAttendanceRecord();
    await fillAndSubmit();

    await expectAlertContaining(BACKEND_MESSAGE);

    expect(screen.queryByText(GENERIC_CREATE_ERROR)).not.toBeInTheDocument();
  }, 15000);

  it("falls back to the network message when the server is unreachable", async () => {
    server.use(
      http.get("*/hr/attendance", () =>
        HttpResponse.json(attendanceListResponse()),
      ),
      http.post("*/attendance-corrections", () => HttpResponse.error()),
    );

    await renderPage();

    await selectAttendanceRecord();
    await fillAndSubmit();

    await expectAlertContaining(NETWORK_MESSAGE);

    expect(screen.queryByText(GENERIC_CREATE_ERROR)).not.toBeInTheDocument();
  }, 15000);
});
