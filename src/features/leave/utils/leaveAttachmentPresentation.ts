import { formatDate } from "../../../app/i18n";
import type { LeaveAttachmentDto } from "../api/leaveAttachmentsApi";

type DateFormatter = (value: string | number | Date) => string;

const CATEGORY_BY_EXTENSION: Readonly<Record<string, string>> = {
  pdf: "leaveDocuments.categoryPdf",

  doc: "leaveDocuments.categoryDocument",
  docx: "leaveDocuments.categoryDocument",
  odt: "leaveDocuments.categoryDocument",
  rtf: "leaveDocuments.categoryDocument",

  jpg: "leaveDocuments.categoryImage",
  jpeg: "leaveDocuments.categoryImage",
  png: "leaveDocuments.categoryImage",
  gif: "leaveDocuments.categoryImage",
  webp: "leaveDocuments.categoryImage",
  bmp: "leaveDocuments.categoryImage",
  svg: "leaveDocuments.categoryImage",
  tif: "leaveDocuments.categoryImage",
  tiff: "leaveDocuments.categoryImage",

  txt: "leaveDocuments.categoryText",
  csv: "leaveDocuments.categoryText",
  md: "leaveDocuments.categoryText",
  log: "leaveDocuments.categoryText",
};

const PREVIEWABLE_EXTENSIONS: ReadonlySet<string> = new Set([
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "gif",
  "webp",
]);

/**
 * Returns the lower-case extension of a file name. Handles null/empty names,
 * Windows and POSIX separators, and names without an extension without
 * throwing.
 */
export function getAttachmentExtension(
  fileName?: string | null,
): string {
  if (!fileName) return "";

  const baseName =
    fileName.split(/[\\/]/).pop()?.trim() ?? "";

  const dotIndex = baseName.lastIndexOf(".");

  if (dotIndex < 0 || dotIndex === baseName.length - 1) {
    return "";
  }

  return baseName.slice(dotIndex + 1).trim().toLowerCase();
}

/**
 * Category is derived from the file name because the backend does not
 * persist or return a content type. Unknown or missing extensions fall back
 * to the generic "File" category.
 */
export function getAttachmentCategoryKey(
  fileName?: string | null,
): string {
  return (
    CATEGORY_BY_EXTENSION[getAttachmentExtension(fileName)] ??
    "leaveDocuments.categoryFile"
  );
}

export function getAttachmentFileIcon(
  fileName?: string | null,
): string {
  const extension = getAttachmentExtension(fileName);

  if (extension === "pdf") return "📄";
  if (extension === "doc" || extension === "docx") return "📝";
  if (
    ["jpg", "jpeg", "png", "gif", "webp", "bmp", "svg"].includes(
      extension,
    )
  ) {
    return "🖼";
  }

  return "📎";
}

export function isAttachmentPreviewable(
  fileName?: string | null,
): boolean {
  return PREVIEWABLE_EXTENSIONS.has(
    getAttachmentExtension(fileName),
  );
}

/**
 * Prefers an explicit display name, then the stored file name, then a
 * caller-supplied translated fallback. Never returns an empty string.
 */
export function getAttachmentDisplayName(
  attachment: Pick<LeaveAttachmentDto, "name" | "fileName">,
  fallback: string,
): string {
  const explicitName = attachment.name?.trim();
  if (explicitName) return explicitName;

  const fileName = attachment.fileName?.trim();
  if (fileName) return fileName;

  return fallback;
}

/**
 * The backend stores the upload timestamp as `createdOn`; `uploadDate` is
 * kept as a legacy alias. Invalid or missing dates return null so the caller
 * can render a placeholder instead of letting `Intl` throw.
 */
export function getAttachmentDisplayDate(
  attachment: Pick<LeaveAttachmentDto, "createdOn" | "uploadDate">,
  formatter: DateFormatter = formatDate,
): string | null {
  const value = attachment.createdOn ?? attachment.uploadDate;

  if (!value) return null;

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) return null;

  return formatter(value);
}
