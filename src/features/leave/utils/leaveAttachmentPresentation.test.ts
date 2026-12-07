import { describe, expect, it } from "vitest";

import type { LeaveAttachmentDto } from "../api/leaveAttachmentsApi";
import {
  getAttachmentCategoryKey,
  getAttachmentDisplayDate,
  getAttachmentDisplayName,
  getAttachmentExtension,
  getAttachmentFileIcon,
  isAttachmentPreviewable,
} from "./leaveAttachmentPresentation";

function makeAttachment(
  overrides: Partial<LeaveAttachmentDto> = {},
): LeaveAttachmentDto {
  return {
    id: 1,
    fileName: "document.pdf",
    ...overrides,
  };
}

describe("getAttachmentExtension", () => {
  it("normalizes case and handles paths and multiple dots", () => {
    expect(getAttachmentExtension("Report.Final.PDF")).toBe("pdf");
    expect(getAttachmentExtension("C:\\Temp\\scan.DOCX")).toBe("docx");
    expect(getAttachmentExtension("/uploads/a.tar.gz")).toBe("gz");
  });

  it("returns an empty string for missing, empty or extensionless names", () => {
    expect(getAttachmentExtension(undefined)).toBe("");
    expect(getAttachmentExtension(null)).toBe("");
    expect(getAttachmentExtension("")).toBe("");
    expect(getAttachmentExtension("README")).toBe("");
    expect(getAttachmentExtension("trailing.")).toBe("");
  });
});

describe("getAttachmentCategoryKey", () => {
  it.each([
    ["policy.pdf", "leaveDocuments.categoryPdf"],
    ["letter.docx", "leaveDocuments.categoryDocument"],
    ["letter.doc", "leaveDocuments.categoryDocument"],
    ["photo.JPG", "leaveDocuments.categoryImage"],
    ["scan.png", "leaveDocuments.categoryImage"],
    ["notes.txt", "leaveDocuments.categoryText"],
    ["data.csv", "leaveDocuments.categoryText"],
  ])("maps %s to %s", (fileName, expectedKey) => {
    expect(getAttachmentCategoryKey(fileName)).toBe(expectedKey);
  });

  it("falls back to the generic category for unknown or missing names", () => {
    expect(getAttachmentCategoryKey("archive.xyz")).toBe(
      "leaveDocuments.categoryFile",
    );
    expect(getAttachmentCategoryKey("no-extension")).toBe(
      "leaveDocuments.categoryFile",
    );
    expect(getAttachmentCategoryKey(undefined)).toBe(
      "leaveDocuments.categoryFile",
    );
  });
});

describe("getAttachmentFileIcon", () => {
  it("returns icons based on the file extension without throwing", () => {
    expect(getAttachmentFileIcon("policy.pdf")).toBe("📄");
    expect(getAttachmentFileIcon("letter.docx")).toBe("📝");
    expect(getAttachmentFileIcon("photo.png")).toBe("🖼");
    expect(getAttachmentFileIcon(undefined)).toBe("📎");
  });
});

describe("isAttachmentPreviewable", () => {
  it("allows PDFs and common image formats only", () => {
    expect(isAttachmentPreviewable("policy.pdf")).toBe(true);
    expect(isAttachmentPreviewable("photo.jpeg")).toBe(true);
    expect(isAttachmentPreviewable("photo.png")).toBe(true);
    expect(isAttachmentPreviewable("letter.docx")).toBe(false);
    expect(isAttachmentPreviewable(undefined)).toBe(false);
  });
});

describe("getAttachmentDisplayName", () => {
  it("prefers a non-empty explicit name", () => {
    expect(
      getAttachmentDisplayName(
        makeAttachment({ name: "  Signed policy  ", fileName: "policy.pdf" }),
        "Unnamed",
      ),
    ).toBe("Signed policy");
  });

  it("falls back to the file name and then the translated fallback", () => {
    expect(
      getAttachmentDisplayName(
        makeAttachment({ name: "", fileName: "policy.pdf" }),
        "Unnamed",
      ),
    ).toBe("policy.pdf");

    expect(
      getAttachmentDisplayName(
        makeAttachment({ name: null, fileName: "" }),
        "Unnamed",
      ),
    ).toBe("Unnamed");
  });
});

describe("getAttachmentDisplayDate", () => {
  const formatter = (value: string | number | Date) => `formatted:${String(value)}`;

  it("uses createdOn and prefers it over the legacy uploadDate", () => {
    expect(
      getAttachmentDisplayDate(
        makeAttachment({
          createdOn: "2026-02-03T10:00:00.000Z",
          uploadDate: "2025-01-01T00:00:00.000Z",
        }),
        formatter,
      ),
    ).toBe("formatted:2026-02-03T10:00:00.000Z");
  });

  it("accepts the legacy uploadDate when createdOn is absent", () => {
    expect(
      getAttachmentDisplayDate(
        makeAttachment({
          createdOn: null,
          uploadDate: "2025-01-01T00:00:00.000Z",
        }),
        formatter,
      ),
    ).toBe("formatted:2025-01-01T00:00:00.000Z");
  });

  it("returns null for missing or invalid dates instead of throwing", () => {
    expect(
      getAttachmentDisplayDate(makeAttachment(), formatter),
    ).toBeNull();

    expect(
      getAttachmentDisplayDate(
        makeAttachment({ createdOn: "not-a-date" }),
        formatter,
      ),
    ).toBeNull();
  });
});
