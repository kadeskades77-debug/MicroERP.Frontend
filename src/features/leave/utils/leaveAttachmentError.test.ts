import { describe, expect, it } from "vitest";

import {
  getAttachmentErrorMessage,
  getAttachmentQueryErrorMessage,
  sanitizeAttachmentMessage,
} from "./leaveAttachmentError";

/** Minimal object that axios's `isAxiosError` guard recognizes. */
function apiError(status: number, data: unknown): Error {
  return Object.assign(
    new Error(`Request failed with status code ${status}`),
    {
      isAxiosError: true,
      response: { status, data },
    },
  );
}

const t = (key: string) => `[${key}]`;

describe("sanitizeAttachmentMessage", () => {
  it("keeps short, plain user-facing messages", () => {
    expect(
      sanitizeAttachmentMessage("  The selected file is empty.  "),
    ).toBe("The selected file is empty.");
  });

  it("rejects empty, oversized and non-string values", () => {
    expect(sanitizeAttachmentMessage("")).toBeUndefined();
    expect(sanitizeAttachmentMessage(undefined)).toBeUndefined();
    expect(sanitizeAttachmentMessage(42)).toBeUndefined();
    expect(sanitizeAttachmentMessage("x".repeat(401))).toBeUndefined();
  });

  it("rejects HTML, stack traces, SQL and server paths", () => {
    expect(
      sanitizeAttachmentMessage("<html><body>error</body></html>"),
    ).toBeUndefined();
    expect(
      sanitizeAttachmentMessage(
        "TypeError: cannot read property\n    at load (C:\\src\\app\\file.ts:12)",
      ),
    ).toBeUndefined();
    expect(
      sanitizeAttachmentMessage(
        "SqlException: SELECT * FROM LeaveAttachments WHERE Id = 1",
      ),
    ).toBeUndefined();
    expect(
      sanitizeAttachmentMessage(
        "Could not open C:\\inetpub\\uploads\\leave.pdf",
      ),
    ).toBeUndefined();
  });
});

describe("getAttachmentErrorMessage — status mapping", () => {
  it("maps network failures", async () => {
    const error = Object.assign(new Error("Network Error"), {
      isAxiosError: true,
    });

    await expect(
      getAttachmentErrorMessage(error, "load", t),
    ).resolves.toBe("[leaveDocuments.errors.network]");
  });

  it.each([
    [401, "leaveDocuments.errors.unauthorized"],
    [403, "leaveDocuments.errors.forbidden"],
    [404, "leaveDocuments.errors.notFound"],
    [409, "leaveDocuments.errors.conflict"],
    [413, "leaveDocuments.errors.tooLarge"],
    [415, "leaveDocuments.errors.unsupportedType"],
    [422, "leaveDocuments.errors.validation"],
    [500, "leaveDocuments.errors.server"],
    [503, "leaveDocuments.errors.server"],
  ])("maps HTTP %s to %s", async (status, expectedKey) => {
    await expect(
      getAttachmentErrorMessage(apiError(status, {}), "upload", t),
    ).resolves.toBe(`[${expectedKey}]`);
  });

  it("surfaces a safe validation message from the API", async () => {
    await expect(
      getAttachmentErrorMessage(
        apiError(400, { message: "The selected file is empty." }),
        "upload",
        t,
      ),
    ).resolves.toBe("The selected file is empty.");
  });

  it("surfaces the first safe validation error from ProblemDetails", async () => {
    await expect(
      getAttachmentErrorMessage(
        apiError(400, {
          title: "One or more validation errors occurred.",
          errors: {
            File: ["The file type is not allowed."],
          },
        }),
        "upload",
        t,
      ),
    ).resolves.toBe("The file type is not allowed.");
  });

  it("reads safe messages from a Blob error body (download responseType)", async () => {
    const blob = new Blob(
      [JSON.stringify({ message: "The document has been removed." })],
      { type: "application/json" },
    );

    await expect(
      getAttachmentErrorMessage(
        apiError(400, blob),
        "download",
        t,
      ),
    ).resolves.toBe("The document has been removed.");
  });

  it("replaces unsafe API messages with the action fallback", async () => {
    await expect(
      getAttachmentErrorMessage(
        apiError(400, {
          message:
            "System.Data.SqlClient.SqlException: SELECT * FROM Users",
        }),
        "delete",
        t,
      ),
    ).resolves.toBe("[leaveDocuments.errors.delete]");
  });

  it("uses the action fallback when a 400 body has no safe message", async () => {
    await expect(
      getAttachmentErrorMessage(apiError(400, {}), "delete", t),
    ).resolves.toBe("[leaveDocuments.errors.delete]");
  });
});

describe("getAttachmentQueryErrorMessage", () => {
  it("maps permission failures without leaking the payload", () => {
    expect(
      getAttachmentQueryErrorMessage(
        apiError(403, { message: "Policy HR.EmployeeLeave.View failed" }),
        t,
      ),
    ).toBe("[leaveDocuments.errors.forbidden]");
  });

  it("surfaces a safe API validation message", () => {
    expect(
      getAttachmentQueryErrorMessage(
        apiError(400, { message: "Invalid leave ID." }),
        t,
      ),
    ).toBe("Invalid leave ID.");
  });

  it("replaces internal hook messages with the localized load fallback", () => {
    expect(
      getAttachmentQueryErrorMessage(
        new Error("Failed to load leave attachments"),
        t,
      ),
    ).toBe("[leaveDocuments.errors.load]");
  });

  it("keeps a safe, non-internal Error message", () => {
    expect(
      getAttachmentQueryErrorMessage(
        new Error("The document list could not be refreshed."),
        t,
      ),
    ).toBe("The document list could not be refreshed.");
  });
});
