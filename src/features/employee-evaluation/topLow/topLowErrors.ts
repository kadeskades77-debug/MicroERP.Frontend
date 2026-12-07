import { isAxiosError } from "axios";

export type TopLowTranslate = (
  key: string,
  params?: Record<string, string>,
) => string;

function readMessageField(data: object): string | null {
  if (!("message" in data)) {
    return null;
  }
  const message = (data as { message?: unknown }).message;
  if (typeof message === "string" && message.trim()) {
    return message.trim();
  }
  return null;
}

function extractBodyMessage(data: unknown): string | null {
  if (typeof data === "string" && data.trim()) {
    return data.trim();
  }
  if (data && typeof data === "object") {
    return readMessageField(data);
  }
  return null;
}

function extractForbiddenMessage(data: unknown): string | null {
  if (typeof data === "string") {
    const trimmed = data.trim();
    if (!trimmed || trimmed.startsWith("<")) {
      return null;
    }
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object") {
        return readMessageField(parsed);
      }
    } catch {
      return trimmed;
    }
    return null;
  }
  if (data && typeof data === "object") {
    return readMessageField(data);
  }
  return null;
}

async function resolveForbiddenMessage(data: unknown): Promise<string | null> {
  if (data instanceof Blob) {
    try {
      const text = await data.text();
      return extractForbiddenMessage(text);
    } catch {
      return null;
    }
  }
  return extractForbiddenMessage(data);
}

/**
 * Error message for a ranking query failure. A 403 is a permission refusal:
 * show the localized permission-denied message, keeping a meaningful backend
 * message when the response body carries one.
 */
export function extractRankingErrorMessage(
  error: unknown,
  t: TopLowTranslate,
): string {
  if (!isAxiosError(error)) {
    return t("error.generic");
  }
  if (error.response?.status === 403) {
    return (
      extractForbiddenMessage(error.response.data) ?? t("error.forbidden")
    );
  }
  return extractBodyMessage(error.response?.data) ?? t("error.generic");
}

/**
 * Error message for an Excel export failure. Export responses use
 * `responseType: "blob"`, so a 403 body arrives as a Blob (often JSON) — read
 * it to recover a backend message instead of showing a blob/generic string.
 */
export async function resolveExportErrorMessage(
  error: unknown,
  t: TopLowTranslate,
): Promise<string> {
  if (!isAxiosError(error)) {
    return t("error.generic");
  }
  if (error.response?.status === 403) {
    const message = await resolveForbiddenMessage(error.response.data);
    return message ?? t("error.forbidden");
  }
  return extractBodyMessage(error.response?.data) ?? t("error.generic");
}
