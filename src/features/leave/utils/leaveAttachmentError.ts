import { isAxiosError } from "axios";

export type AttachmentErrorAction =
  | "load"
  | "upload"
  | "download"
  | "delete";

type Translate = (key: string) => string;

const ACTION_FALLBACK_KEY: Readonly<
  Record<AttachmentErrorAction, string>
> = {
  load: "leaveDocuments.errors.load",
  upload: "leaveDocuments.errors.upload",
  download: "leaveDocuments.errors.download",
  delete: "leaveDocuments.errors.delete",
};

/**
 * Hook/internal strings that are not user-facing copy. They are replaced by
 * a localized fallback instead of being shown verbatim.
 */
const INTERNAL_MESSAGES: ReadonlySet<string> = new Set([
  "Failed to load leave attachments",
  "Failed to load special leave attachments",
]);

/**
 * Messages that look like diagnostics (stack traces, SQL, exception types,
 * server paths) must never reach the user. Anything matching one of these is
 * discarded and replaced by a localized, actionable message.
 */
const TECHNICAL_PATTERNS: readonly RegExp[] = [
  /<\s*(?:!doctype|html|body|script|div|span|p)\b/i,
  /\bSystem\.[A-Za-z]/,
  /\bMicrosoft\.[A-Za-z]/,
  /\b(?:Sql|Npgsql|MySql|Oracle)(?:Exception|Error)\b/i,
  /\b(?:DbUpdate|DbUpdateConcurrency|InvalidOperation|NullReference|ArgumentException)\b/,
  /\b(?:TypeError|ReferenceError|SyntaxError|RangeError)\b/,
  /\b(?:SELECT|INSERT|UPDATE|DELETE|DROP|ALTER|CREATE)\s+(?:TOP\s+\d+\s+)?(?:FROM|INTO|TABLE|INDEX|DATABASE|\[)/i,
  /\b(?:FROM|JOIN)\s+\[?[A-Za-z_][\w.]*\]?\s+(?:WHERE|ON)\b/i,
  /(?:[A-Za-z]:\\|\\\\[A-Za-z0-9._-]+\\|\/(?:src|app|var|home|opt|usr)\/)/,
  /\b[\w.-]+\.(?:cs|ts|tsx|jsx?|java|py|php):\d+\b/i,
  /\bstack\s*trace\b/i,
  /\bat\s+[\w$.<>]+\s*\(/,
];

/**
 * Returns a trimmed, reasonably sized message only when it is safe to show
 * to an end user. Technical diagnostics and internal fallbacks are rejected.
 */
export function sanitizeAttachmentMessage(
  value: unknown,
): string | undefined {
  if (typeof value !== "string") return undefined;

  const trimmed = value.replace(/\s+/g, " ").trim();

  if (!trimmed || trimmed.length > 400) return undefined;
  if (INTERNAL_MESSAGES.has(trimmed)) return undefined;

  if (trimmed.startsWith("<")) return undefined;

  if (TECHNICAL_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return undefined;
  }

  return trimmed;
}

function firstValidationError(errors: unknown): string | undefined {
  if (!errors) return undefined;

  if (Array.isArray(errors)) {
    for (const item of errors) {
      const message = sanitizeAttachmentMessage(item);
      if (message) return message;
    }

    return undefined;
  }

  if (typeof errors === "object") {
    for (const value of Object.values(
      errors as Record<string, unknown>,
    )) {
      const message = sanitizeAttachmentMessage(value);

      if (message) return message;

      if (Array.isArray(value)) {
        for (const item of value) {
          const nested = sanitizeAttachmentMessage(item);
          if (nested) return nested;
        }
      }
    }
  }

  return undefined;
}

function extractPayloadMessage(
  payload: unknown,
): string | undefined {
  if (!payload || typeof payload !== "object") {
    return sanitizeAttachmentMessage(payload);
  }

  const record = payload as Record<string, unknown>;

  const direct = sanitizeAttachmentMessage(record.message);
  if (direct) return direct;

  const detail = sanitizeAttachmentMessage(record.detail);
  if (detail) return detail;

  const validation = firstValidationError(record.errors);
  if (validation) return validation;

  // ASP.NET ProblemDetails often only has a generic `title`.
  return sanitizeAttachmentMessage(record.title);
}

function parsePayloadText(text: string): string | undefined {
  const trimmed = text.trim();

  if (!trimmed) return undefined;

  try {
    const parsed: unknown = JSON.parse(trimmed);

    if (typeof parsed === "string") {
      return sanitizeAttachmentMessage(parsed);
    }

    return extractPayloadMessage(parsed);
  } catch {
    return sanitizeAttachmentMessage(trimmed);
  }
}

async function readPayloadMessage(
  data: unknown,
): Promise<string | undefined> {
  if (data instanceof Blob) {
    try {
      return parsePayloadText(await data.text());
    } catch {
      return undefined;
    }
  }

  if (typeof data === "string") {
    return parsePayloadText(data);
  }

  return extractPayloadMessage(data);
}

function statusMessageKey(status: number): string | undefined {
  switch (status) {
    case 401:
      return "leaveDocuments.errors.unauthorized";
    case 403:
      return "leaveDocuments.errors.forbidden";
    case 404:
      return "leaveDocuments.errors.notFound";
    case 409:
      return "leaveDocuments.errors.conflict";
    case 413:
      return "leaveDocuments.errors.tooLarge";
    case 415:
      return "leaveDocuments.errors.unsupportedType";
    case 422:
      return "leaveDocuments.errors.validation";
    default:
      return status >= 500
        ? "leaveDocuments.errors.server"
        : undefined;
  }
}

function genericErrorMessage(
  error: unknown,
): string | undefined {
  if (!(error instanceof Error)) return undefined;

  return sanitizeAttachmentMessage(error.message);
}

/**
 * Resolves an attachment mutation failure (upload/download/delete) into a
 * localized, user-facing message. Validation messages returned by the API are
 * surfaced only when they are safe; everything else is mapped by HTTP status.
 */
export async function getAttachmentErrorMessage(
  error: unknown,
  action: AttachmentErrorAction,
  t: Translate,
): Promise<string> {
  const fallback = t(ACTION_FALLBACK_KEY[action]);

  if (isAxiosError(error)) {
    const response = error.response;

    if (!response) {
      return t("leaveDocuments.errors.network");
    }

    const mappedKey = statusMessageKey(response.status);

    if (mappedKey) {
      return t(mappedKey);
    }

    const payloadMessage = await readPayloadMessage(
      response.data,
    );

    return payloadMessage ?? fallback;
  }

  return genericErrorMessage(error) ?? fallback;
}

/**
 * Synchronous variant for the list query, whose error body is JSON rather
 * than a Blob.
 */
export function getAttachmentQueryErrorMessage(
  error: unknown,
  t: Translate,
): string {
  const fallback = t(ACTION_FALLBACK_KEY.load);

  if (isAxiosError(error)) {
    const response = error.response;

    if (!response) {
      return t("leaveDocuments.errors.network");
    }

    const mappedKey = statusMessageKey(response.status);

    if (mappedKey) {
      return t(mappedKey);
    }

    const payloadMessage = extractPayloadMessage(
      response.data,
    );

    return payloadMessage ?? fallback;
  }

  return genericErrorMessage(error) ?? fallback;
}
