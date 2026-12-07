import {
  readSessionItem,
  removeSessionItem,
  writeSessionItem,
} from "../../../utils/safeStorage";
import type { PublicApplyResultDto } from "../types/publicCareers.types";

const STORAGE_KEY = "microerp.publicCareers.applyConfirmation";

export type StoredApplyConfirmation = PublicApplyResultDto & {
  vacancyId: number;
  /** Captured from the public vacancy detail DTO at submit time (backend result only carries the English title). */
  vacancyTitleAr?: string | null;
};

function isValidConfirmation(
  value: unknown,
): value is StoredApplyConfirmation {
  if (!value || typeof value !== "object") return false;

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.vacancyId === "number" &&
    Number.isInteger(candidate.vacancyId) &&
    typeof candidate.applicationReference === "string" &&
    candidate.applicationReference.trim().length > 0 &&
    typeof candidate.vacancyCode === "string" &&
    typeof candidate.vacancyTitleEn === "string" &&
    typeof candidate.appliedOn === "string" &&
    candidate.appliedOn.trim().length > 0 &&
    (candidate.vacancyTitleAr === undefined ||
      candidate.vacancyTitleAr === null ||
      typeof candidate.vacancyTitleAr === "string")
  );
}

/**
 * Reads the stored confirmation for the given vacancy.
 *
 * Returns `null` when storage is unavailable, the JSON is malformed,
 * required fields are missing, or the stored confirmation belongs to a
 * different vacancy — a confirmation can never surface for another
 * vacancy. Corrupt payloads are removed; valid payloads for other
 * vacancies are left untouched so they remain restorable.
 */
export function readApplyConfirmation(
  vacancyId: number,
): StoredApplyConfirmation | null {
  const raw = readSessionItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);

    if (!isValidConfirmation(parsed)) {
      removeSessionItem(STORAGE_KEY);
      return null;
    }

    return parsed.vacancyId === vacancyId ? parsed : null;
  } catch {
    removeSessionItem(STORAGE_KEY);
    return null;
  }
}

/**
 * Persists the minimum confirmation payload for the success screen.
 * Overwrites any previous confirmation; never throws.
 */
export function writeApplyConfirmation(
  confirmation: StoredApplyConfirmation,
): void {
  try {
    writeSessionItem(STORAGE_KEY, JSON.stringify(confirmation));
  } catch {
    /* serialization failure: in-memory state still holds the confirmation */
  }
}
