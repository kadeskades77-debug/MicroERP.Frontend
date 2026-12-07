import {
  AttendanceCorrectionStatus,
  AttendanceStatus,
  AttendanceTransactionType,
  ShiftNumber,
} from "../types/attendance.types";

export type AttendanceStatusVariant =
  | "active"
  | "warning"
  | "danger"
  | "info"
  | "default";

type Translate = (key: string) => string;

export const STATUS_LABEL_KEYS: Record<number, string> = {
  [AttendanceStatus.Present]: "attendance.statusPresent",
  [AttendanceStatus.Absent]: "attendance.statusAbsent",
  [AttendanceStatus.PartialAttendance]: "attendance.statusPartial",
  [AttendanceStatus.MissingCheckIn]: "attendance.statusMissingCheckIn",
  [AttendanceStatus.MissingCheckOut]: "attendance.statusMissingCheckOut",
  [AttendanceStatus.OnLeave]: "attendance.statusOnLeave",
  [AttendanceStatus.Holiday]: "attendance.statusHoliday",
  [AttendanceStatus.Weekend]: "attendance.statusWeekend",
};

const STATUS_VARIANTS: Record<number, AttendanceStatusVariant> = {
  [AttendanceStatus.Present]: "active",
  [AttendanceStatus.Absent]: "danger",
  [AttendanceStatus.PartialAttendance]: "warning",
  [AttendanceStatus.MissingCheckIn]: "danger",
  [AttendanceStatus.MissingCheckOut]: "danger",
  [AttendanceStatus.OnLeave]: "info",
  [AttendanceStatus.Holiday]: "default",
  [AttendanceStatus.Weekend]: "default",
};

function normalizeAttendanceStatus(
  value: string | number | null | undefined,
): AttendanceStatus | null {
  if (value == null) return null;

  if (typeof value === "number") {
    return Number.isFinite(value) ? (value as AttendanceStatus) : null;
  }

  const trimmed = value.trim();
  if (trimmed === "") return null;

  if (Object.prototype.hasOwnProperty.call(AttendanceStatus, trimmed)) {
    return AttendanceStatus[trimmed as keyof typeof AttendanceStatus];
  }

  const numeric = Number(trimmed);
  return Number.isFinite(numeric) ? (numeric as AttendanceStatus) : null;
}

export function getAttendanceStatusLabel(
  status: string | number | null | undefined,
  t: Translate,
): string {
  const normalized = normalizeAttendanceStatus(status);
  const labelKey =
    normalized == null ? undefined : STATUS_LABEL_KEYS[normalized];

  return labelKey ? t(labelKey) : t("attendance.statusUnknown");
}

export function getAttendanceStatusVariant(
  status: string | number | null | undefined,
): AttendanceStatusVariant {
  const normalized = normalizeAttendanceStatus(status);

  if (normalized == null) return "default";

  return STATUS_VARIANTS[normalized] ?? "default";
}

/**
 * The API serialises enums as strings (`"Pending"`, `"Present"`), while the
 * frontend enum constants are numeric. Accept both representations so the
 * Pending-only row actions keep rendering for either payload shape.
 */
export function isAttendanceCorrectionPending(
  status: string | number | null | undefined,
): boolean {
  if (status == null) return false;

  if (typeof status === "number") {
    return status === AttendanceCorrectionStatus.Pending;
  }

  const trimmed = status.trim();

  if (trimmed === "") return false;

  if (
    Object.prototype.hasOwnProperty.call(
      AttendanceCorrectionStatus,
      trimmed,
    )
  ) {
    return (
      AttendanceCorrectionStatus[
        trimmed as keyof typeof AttendanceCorrectionStatus
      ] === AttendanceCorrectionStatus.Pending
    );
  }

  const numeric = Number(trimmed);

  return (
    Number.isFinite(numeric) &&
    numeric === AttendanceCorrectionStatus.Pending
  );
}

function normalizeEnumValue(
  value: string | number | null | undefined,
  enumObject: Record<string, number>,
): number | null {
  if (value == null) return null;

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  const trimmed = value.trim();
  if (trimmed === "") return null;

  if (Object.prototype.hasOwnProperty.call(enumObject, trimmed)) {
    return enumObject[trimmed];
  }

  const numeric = Number(trimmed);
  return Number.isFinite(numeric) ? numeric : null;
}

export function getAttendanceTransactionTypeLabel(
  value: string | number | null | undefined,
  t: Translate,
): string {
  const normalized = normalizeEnumValue(value, AttendanceTransactionType);

  if (normalized === AttendanceTransactionType.CheckIn) {
    return t("attendance.checkIn");
  }

  if (normalized === AttendanceTransactionType.CheckOut) {
    return t("attendance.checkOut");
  }

  return value == null ? "" : String(value);
}

export function getShiftNumberLabel(
  value: string | number | null | undefined,
  t: Translate,
): string {
  const SHIFT_LABEL_KEYS: Record<number, string> = {
    [ShiftNumber.None]: "attendance.correctionShiftNone",
    [ShiftNumber.First]: "attendance.correctionShiftFirst",
    [ShiftNumber.Second]: "attendance.correctionShiftSecond",
  };

  const normalized = normalizeEnumValue(value, ShiftNumber);
  const labelKey = normalized == null ? undefined : SHIFT_LABEL_KEYS[normalized];

  return labelKey ? t(labelKey) : value == null ? "" : String(value);
}
