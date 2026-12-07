import { LEAVE_TYPE_KEYS } from "../constants/leaveConstants";
import { LeaveType } from "../types/leave.types";

type Translate = (key: string) => string;

// Existing Special Leave classification: the same numeric leave-type
// values the backend treats as special (Maternity..Marriage, 5-9).
const SPECIAL_LEAVE_TYPE_IDS: ReadonlySet<number> = new Set<number>([
  LeaveType.Maternity,
  LeaveType.Paternity,
  LeaveType.BereavementFirstDegree,
  LeaveType.BereavementSecondDegree,
  LeaveType.Marriage,
]);

export function isSpecialLeaveType(leaveTypeId: number): boolean {
  return SPECIAL_LEAVE_TYPE_IDS.has(leaveTypeId);
}

export function getLeaveTypeLabel(
  leaveTypeId: number,
  t: Translate,
): string {
  const key = LEAVE_TYPE_KEYS[leaveTypeId];
  return key ? t(key) : String(leaveTypeId);
}

export function getStatusVariant(
  statusId: number,
): "active" | "warning" | "danger" | "info" | "default" {
  if (statusId === 2) return "active";
  if (statusId === 1) return "warning";
  if (statusId === 3) return "danger";
  if (statusId === 4) return "default";
  return "info";
}

export function getUsageColor(
  percentage: number,
): "success" | "warning" | "error" {
  if (percentage >= 80) return "error";
  if (percentage >= 50) return "warning";
  return "success";
}
