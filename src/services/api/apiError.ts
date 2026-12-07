import { isAxiosError } from "axios";

import {
  translations,
  type SupportedLanguage,
} from "../../app/i18n/translations";

interface ApiErrorPayload {
  message?: unknown;
  detail?: unknown;
  errors?: unknown;
}

type ApiStatusMessageKey =
  | "forbidden"
  | "network"
  | "server"
  | "unauthorized";

const LANGUAGE_KEY = "appLanguage";

function getLanguage(): SupportedLanguage {
  let stored: string | null = null;

  try {
    stored = localStorage.getItem(LANGUAGE_KEY);
  } catch {
    /* storage unavailable: fall back to default */
  }

  return stored === "ar" || stored === "en"
    ? stored
    : "en";
}

function getTranslation(
  language: SupportedLanguage,
  key: string,
): string | undefined {
  const bundle = translations[language] as Record<
    string,
    unknown
  >;

  let current: unknown = bundle;

  for (const segment of key.split(".")) {
    if (
      typeof current !== "object" ||
      current === null
    ) {
      return undefined;
    }

    current = (current as Record<string, unknown>)[
      segment
    ];
  }

  return typeof current === "string"
    ? current
    : undefined;
}

function resolveStatusMessage(
  key: ApiStatusMessageKey,
): string {
  const path = `apiError.${key}`;

  return (
    getTranslation(getLanguage(), path) ??
    getTranslation("en", path) ??
    path
  );
}

function getStatusMessage(
  status: number,
): string | undefined {
  if (status === 401) {
    return resolveStatusMessage("unauthorized");
  }

  if (status === 403) {
    return resolveStatusMessage("forbidden");
  }

  if (status >= 500) {
    return resolveStatusMessage("server");
  }

  return undefined;
}

function firstValidationError(errors: unknown): string | undefined {
  if (!errors || typeof errors !== "object") return undefined;

  for (const value of Object.values(errors as Record<string, unknown>)) {
    if (typeof value === "string" && value.trim()) {
      return value;
    }

    if (Array.isArray(value)) {
      const first = value.find(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0,
      );

      if (first) return first;
    }
  }

  return undefined;
}

function extractPayloadMessage(payload: ApiErrorPayload): string | undefined {
  if (typeof payload.message === "string" && payload.message.trim()) {
    return payload.message;
  }

  if (typeof payload.detail === "string" && payload.detail.trim()) {
    return payload.detail;
  }

  return firstValidationError(payload.errors);
}

export function canSurfacePayloadMessage(
  status: number,
): boolean {
  return status !== 401 && status !== 403 && status < 500;
}

export function getApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (isAxiosError(error)) {
    const response = error.response;

    if (!response) {
      return resolveStatusMessage("network");
    }

    const statusMessage = getStatusMessage(
      response.status,
    );

    if (statusMessage) {
      return statusMessage;
    }

    if (canSurfacePayloadMessage(response.status)) {
      const data = response.data;

      if (data && typeof data === "object") {
        const message = extractPayloadMessage(
          data as ApiErrorPayload,
        );

        if (message) {
          return message;
        }
      }
    }
  }

  return fallback;
}

function sanitizeMessage(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;

  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith("<")) return undefined;

  return trimmed;
}

function parseErrorBodyText(text: string): string | undefined {
  const trimmed = text.trim();
  if (!trimmed) return undefined;

  try {
    const parsed: unknown = JSON.parse(trimmed);

    if (typeof parsed === "string") {
      return sanitizeMessage(parsed);
    }

    if (parsed && typeof parsed === "object") {
      return sanitizeMessage(extractPayloadMessage(parsed as ApiErrorPayload));
    }

    return undefined;
  } catch {
    return sanitizeMessage(trimmed);
  }
}

async function resolveErrorMessage(data: unknown): Promise<string | undefined> {
  if (data instanceof Blob) {
    try {
      return parseErrorBodyText(await data.text());
    } catch {
      return undefined;
    }
  }

  if (typeof data === "string") {
    return parseErrorBodyText(data);
  }

  if (data && typeof data === "object") {
    return sanitizeMessage(extractPayloadMessage(data as ApiErrorPayload));
  }

  return undefined;
}

export async function getApiErrorMessageAsync(
  error: unknown,
  fallback: string,
): Promise<string> {
  if (isAxiosError(error)) {
    const response = error.response;

    if (!response) {
      return resolveStatusMessage("network");
    }

    const statusMessage = getStatusMessage(
      response.status,
    );

    if (statusMessage) {
      return statusMessage;
    }

    if (canSurfacePayloadMessage(response.status)) {
      const message = await resolveErrorMessage(
        response.data,
      );

      if (message) {
        return message;
      }
    }
  }

  return fallback;
}

export function getQueryErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (isAxiosError(error)) {
    const response = error.response;

    if (!response) {
      return resolveStatusMessage("network");
    }

    const statusMessage = getStatusMessage(
      response.status,
    );

    if (statusMessage) {
      return statusMessage;
    }

    const data = response.data;

    if (typeof data === "string") {
      const message = parseErrorBodyText(data);

      if (message) {
        return message;
      }
    }

    return getApiErrorMessage(error, fallback);
  }

  if (error instanceof Error) {
    const message = error.message.trim();

    if (message) {
      return message;
    }
  }

  return fallback;
}
