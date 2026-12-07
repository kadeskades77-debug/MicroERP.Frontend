import { formatDecimal, formatDate, formatTime } from "../../../app/i18n";
import {
  OvertimeSource,
  OvertimeStatus,
  OvertimeType,
} from "../types/attendance.types";

type Translate = (key: string) => string;

export const OVERTIME_TYPE_LABEL_KEYS: Record<OvertimeType, string> = {
  [OvertimeType.Normal]: "attendance.overtimeTypeNormal",
  [OvertimeType.Weekend]: "attendance.overtimeTypeWeekend",
  [OvertimeType.Holiday]: "attendance.overtimeTypeHoliday",
};

export const OVERTIME_STATUS_LABEL_KEYS: Record<OvertimeStatus, string> = {
  [OvertimeStatus.Pending]: "attendance.overtimeStatusPending",
  [OvertimeStatus.Approved]: "attendance.overtimeStatusApproved",
  [OvertimeStatus.Rejected]: "attendance.overtimeStatusRejected",
  [OvertimeStatus.Cancelled]: "attendance.overtimeStatusCancelled",
};

export const OVERTIME_SOURCE_LABEL_KEYS: Record<OvertimeSource, string> = {
  [OvertimeSource.Attendance]: "attendance.overtimeSourceAttendance",
  [OvertimeSource.Manual]: "attendance.overtimeSourceManual",
};

/**
 * The backend serialises enums as their string names, while a few legacy
 * payloads/tests still use the numeric enum value. Normalise both shapes
 * before indexing the label/colour maps so neither form misrenders.
 */
function normalizeOvertimeEnum<T extends string>(
  value: T | string | number | null | undefined,
  enumObject: Record<string, T>,
  numericValues: Record<number, T>,
): T | null {
  if (value == null) return null;

  if (typeof value === "number") {
    return numericValues[value] ?? null;
  }

  const trimmed = value.trim();
  if (trimmed === "") return null;

  if (Object.prototype.hasOwnProperty.call(enumObject, trimmed)) {
    return enumObject[trimmed];
  }

  const numeric = Number(trimmed);
  return Number.isFinite(numeric) ? numericValues[numeric] ?? null : null;
}

export function getOvertimeTypeLabel(
  type: OvertimeType | string | number,
  t: Translate,
): string {
  const normalized = normalizeOvertimeEnum(type, OvertimeType, {
    1: OvertimeType.Normal,
    2: OvertimeType.Weekend,
    3: OvertimeType.Holiday,
  });

  return t(
    (normalized && OVERTIME_TYPE_LABEL_KEYS[normalized]) ??
      "attendance.reports.overtimeType",
  );
}

export function getOvertimeStatusLabel(
  status: OvertimeStatus | string | number,
  t: Translate,
): string {
  const normalized = normalizeOvertimeEnum(status, OvertimeStatus, {
    1: OvertimeStatus.Pending,
    2: OvertimeStatus.Approved,
    3: OvertimeStatus.Rejected,
    4: OvertimeStatus.Cancelled,
  });

  return t(
    (normalized && OVERTIME_STATUS_LABEL_KEYS[normalized]) ??
      "attendance.status",
  );
}

export function getOvertimeSourceLabel(
  source: OvertimeSource | string | number,
  t: Translate,
): string {
  const normalized = normalizeOvertimeEnum(source, OvertimeSource, {
    1: OvertimeSource.Attendance,
    2: OvertimeSource.Manual,
  });

  return t(
    (normalized && OVERTIME_SOURCE_LABEL_KEYS[normalized]) ??
      "attendance.reports.overtimeSource",
  );
}

export function getOvertimeStatusVariant(
  status: OvertimeStatus | string | number,
): "warning" | "success" | "danger" | "default" {
  const normalized = normalizeOvertimeEnum(status, OvertimeStatus, {
    1: OvertimeStatus.Pending,
    2: OvertimeStatus.Approved,
    3: OvertimeStatus.Rejected,
    4: OvertimeStatus.Cancelled,
  });

  if (normalized === OvertimeStatus.Pending) return "warning";
  if (normalized === OvertimeStatus.Approved) return "success";
  if (normalized === OvertimeStatus.Rejected) return "danger";
  return "default";
}

export function isOvertimePending(
  status: OvertimeStatus | string | number,
): boolean {
  const normalized = normalizeOvertimeEnum(status, OvertimeStatus, {
    1: OvertimeStatus.Pending,
    2: OvertimeStatus.Approved,
    3: OvertimeStatus.Rejected,
    4: OvertimeStatus.Cancelled,
  });

  return normalized === OvertimeStatus.Pending;
}

/**
 * Paired-name selection, same convention as `getLocalizedName` in
 * `department.types.ts` / `employee.types.ts`: the API returns both languages
 * and the client picks. Falls back to the English name when the row has no
 * Arabic value (or the row came from an endpoint that projects only `NameEn`).
 */
export function getOvertimeDepartmentName(
  row: { department: string | null; departmentAr?: string | null },
  language: string,
): string | null {
  return language === "ar" ? row.departmentAr ?? row.department : row.department;
}

/**
 * Section root for every overtime list route. Detail, edit and create pages
 * fall back to it whenever no origin was carried in router state (deep link,
 * refreshed tab, browser history entry).
 */
export const OVERTIME_LIST_PATH = "/attendance/overtime";

/**
 * Origin is carried in `history.state` (never in the query string, which
 * would otherwise leak into shared/bookmarked URLs and break caching).
 */
export type OvertimeListOriginState = { from?: string };

/**
 * Accepts only paths owned by the overtime list section, so a stale or
 * hand-crafted `state.from` can never bounce the user to an unrelated page.
 */
export function resolveOvertimeListPath(from: unknown): string {
  return typeof from === "string" && from.startsWith(`${OVERTIME_LIST_PATH}/`)
    ? from
    : OVERTIME_LIST_PATH;
}

/** Breadcrumb/back-label key for an overtime list origin path. */
export function getOvertimeListTitleKey(path: string): string {
  if (path.startsWith(`${OVERTIME_LIST_PATH}/pending`)) {
    return "attendance.overtime.pendingTitle";
  }

  if (path.startsWith(`${OVERTIME_LIST_PATH}/unpaid`)) {
    return "attendance.overtime.unpaidTitle";
  }

  if (path.startsWith(`${OVERTIME_LIST_PATH}/employee`)) {
    return "attendance.overtime.employeeTitle";
  }

  return "attendance.overtime.listTitle";
}

export function formatOvertimeDateTime(value: string): string {
  try {
    const date = new Date(value);
    return (
      formatDate(date) + " " + formatTime(date, { hour: "2-digit", minute: "2-digit" })
    );
  } catch {
    return value;
  }
}

export function formatOvertimeHours(hours: number): string {
  if (hours === 0) return "0h";
  const whole = Math.floor(hours);
  const minutes = Math.round((hours - whole) * 60);
  if (minutes === 0) return `${whole}h`;
  return `${whole}h ${minutes}m`;
}

export function formatOvertimeAmount(amount: number): string {
  return formatDecimal(amount);
}

/** API timestamps (`2026-10-01T14:30:00`) → `<input type="datetime-local">` value. */
export function toDateTimeLocal(value: string): string {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(value);
  return match ? `${match[1]}T${match[2]}` : value;
}
