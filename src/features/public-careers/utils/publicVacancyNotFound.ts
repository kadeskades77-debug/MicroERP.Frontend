import { isAxiosError } from "axios";

const VACANCY_NOT_FOUND_MESSAGE = "Job vacancy not found.";

/**
 * Classifies public vacancy GET failures as a definitive unavailable
 * vacancy (missing, unpublished, or expired).
 *
 * The backend reports every unavailable vacancy with one generic
 * `Job vacancy not found.` failure (HTTP 400, or 404 if ever changed),
 * so only that exact message on the vacancy query response is treated
 * as not-found. Any other 400, network failure, or 5xx stays a normal
 * retryable error.
 */
export function isPublicVacancyNotFound(error: unknown): boolean {
  if (!isAxiosError(error)) return false;

  if (error.response?.status === 404) return true;

  const data = error.response?.data;
  if (!data || typeof data !== "object") return false;

  const message = (data as { message?: unknown }).message;
  return (
    typeof message === "string" &&
    message.trim().toLowerCase() ===
      VACANCY_NOT_FOUND_MESSAGE.toLowerCase()
  );
}
