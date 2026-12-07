import { configure } from "@testing-library/dom";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { permissions } from "../app/authorization";
import { formatDate } from "../app/i18n";
import { apiSuccess } from "../test/fixtures";
import { renderWithProviders } from "../test/render";
import { server } from "../test/server";
import { LeaveAttachmentsSection } from "./LeaveAttachmentsSection";

// jsdom has no IntersectionObserver / ResizeObserver; TableRegion's sticky
// horizontal scrollbar uses both on mount (same approach as the existing
// LeaveListPage / RoleListPage tests).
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

configure({ asyncUtilTimeout: 5000 });

const REGULAR_ID = 7;
const SPECIAL_ID = 9;

const ALL_ATTACHMENT_PERMISSIONS = [
  permissions.employeeLeave.view,
  permissions.employeeLeave.create,
  permissions.employeeLeave.delete,
  permissions.employeeLeave.specialLeaveView,
  permissions.employeeLeave.specialLeaveCreate,
  permissions.employeeLeave.specialLeaveCancel,
];

const regularUrl = `*/LeaveAttachments/employee-leave/${REGULAR_ID}`;
const specialUrl = `*/LeaveAttachments/special-leave/${SPECIAL_ID}`;

function renderSection(
  type: "regular" | "special",
  options: { language?: "en" | "ar" } = {},
) {
  const leaveId = type === "regular" ? REGULAR_ID : SPECIAL_ID;

  return renderWithProviders(
    <LeaveAttachmentsSection leaveId={leaveId} type={type} />,
    {
      permissions: ALL_ATTACHMENT_PERMISSIONS,
      ...options,
    },
  );
}

function rowFor(fileName: string): HTMLElement {
  const row = screen.getByText(fileName).closest("tr");

  if (!row) {
    throw new Error(`No table row found for ${fileName}`);
  }

  return row;
}

describe("LeaveAttachmentsSection — rendering", () => {
  it("renders Regular Leave attachments with a fileName-derived category and createdOn date", async () => {
    server.use(
      http.get(regularUrl, () =>
        HttpResponse.json(
          apiSuccess([
            {
              id: 1,
              fileName: "policy.pdf",
              createdOn: "2026-02-03T10:00:00.000Z",
            },
            {
              id: 2,
              fileName: "letter.docx",
              createdOn: "2026-01-15T09:00:00.000Z",
            },
          ]),
        ),
      ),
    );

    await renderSection("regular");

    expect(await screen.findByText("policy.pdf")).toBeInTheDocument();
    expect(document.documentElement.dir).toBe("ltr");
    expect(within(rowFor("policy.pdf")).getByText("PDF")).toBeInTheDocument();
    expect(
      within(rowFor("policy.pdf")).getByText(
        formatDate("2026-02-03T10:00:00.000Z"),
      ),
    ).toBeInTheDocument();

    expect(within(rowFor("letter.docx")).getByText("Document")).toBeInTheDocument();
  });

  it("renders Special Leave attachments through the special endpoint", async () => {
    server.use(
      http.get(specialUrl, () =>
        HttpResponse.json(
          apiSuccess([
            {
              id: 4,
              fileName: "medical.jpg",
              createdOn: "2026-03-01T08:30:00.000Z",
            },
          ]),
        ),
      ),
    );

    await renderSection("special");

    expect(await screen.findByText("medical.jpg")).toBeInTheDocument();
    expect(within(rowFor("medical.jpg")).getByText("Image")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Preview" }),
    ).toBeInTheDocument();
  });

  it("renders safely when only the guaranteed backend fields are present", async () => {
    server.use(
      http.get(regularUrl, () =>
        HttpResponse.json(
          apiSuccess([
            {
              id: 3,
              fileName: "archive",
            },
          ]),
        ),
      ),
    );

    await renderSection("regular");

    expect(await screen.findByText("archive")).toBeInTheDocument();

    const row = rowFor("archive");
    expect(within(row).getByText("File")).toBeInTheDocument();
    expect(within(row).getByText("—")).toBeInTheDocument();
  });
});

describe("LeaveAttachmentsSection — user-facing errors", () => {
  it("shows a clear permission message when the list request is forbidden", async () => {
    server.use(
      http.get(regularUrl, () =>
        HttpResponse.json(
          { message: "Policy HR.EmployeeLeave.View failed" },
          { status: 403 },
        ),
      ),
    );

    await renderSection("regular");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "You do not have permission to manage leave documents.",
    );
  });

  it("shows the Arabic permission message and sets RTL direction", async () => {
    server.use(
      http.get(regularUrl, () =>
        HttpResponse.json({ message: "Forbidden" }, { status: 403 }),
      ),
    );

    await renderSection("regular", { language: "ar" });

    expect(
      await screen.findByText(
        "ليس لديك صلاحية لإدارة مستندات الإجازة.",
      ),
    ).toBeInTheDocument();
    expect(document.documentElement.dir).toBe("rtl");
  });

  it("surfaces a safe API validation message when upload fails", async () => {
    server.use(
      http.get(regularUrl, () =>
        HttpResponse.json(
          apiSuccess([
            {
              id: 1,
              fileName: "policy.pdf",
              createdOn: "2026-02-03T10:00:00.000Z",
            },
          ]),
        ),
      ),
      http.post(regularUrl, () =>
        HttpResponse.json(
          {
            success: false,
            message: "The selected file is empty.",
            data: null,
          },
          { status: 400 },
        ),
      ),
    );

    const { container } = await renderSection("regular");
    await screen.findByText("policy.pdf");

    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement | null;

    expect(input).not.toBeNull();

    const user = userEvent.setup();
    await user.upload(
      input as HTMLInputElement,
      new File(["x"], "policy.pdf", { type: "application/pdf" }),
    );

    expect(
      await screen.findByText("The selected file is empty."),
    ).toBeInTheDocument();
  });

  it("shows a friendly not-found message when download fails", async () => {
    server.use(
      http.get(regularUrl, () =>
        HttpResponse.json(
          apiSuccess([
            {
              id: 1,
              fileName: "policy.pdf",
              createdOn: "2026-02-03T10:00:00.000Z",
            },
          ]),
        ),
      ),
      http.get("*/LeaveAttachments/1/download", () =>
        HttpResponse.json(
          { message: "Attachment not found." },
          { status: 404 },
        ),
      ),
    );

    await renderSection("regular");
    await screen.findByText("policy.pdf");

    const user = userEvent.setup();
    await user.click(
      screen.getByRole("button", { name: "Download" }),
    );

    expect(
      await screen.findByText(
        "This document no longer exists. Refresh the page and try again.",
      ),
    ).toBeInTheDocument();
  });

  it("shows a friendly not-found message when delete fails", async () => {
    server.use(
      http.get(regularUrl, () =>
        HttpResponse.json(
          apiSuccess([
            {
              id: 1,
              fileName: "policy.pdf",
              createdOn: "2026-02-03T10:00:00.000Z",
            },
          ]),
        ),
      ),
      http.delete("*/LeaveAttachments/employee-leave/1", () =>
        HttpResponse.json(
          { message: "Attachment not found" },
          { status: 404 },
        ),
      ),
    );

    await renderSection("regular");
    await screen.findByText("policy.pdf");

    const user = userEvent.setup();
    await user.click(
      screen.getByRole("button", { name: "Delete Attachment" }),
    );

    const dialog = await screen.findByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", {
        name: "Delete Attachment",
      }),
    );

    expect(
      await screen.findByText(
        "This document no longer exists. Refresh the page and try again.",
      ),
    ).toBeInTheDocument();
  });
});
