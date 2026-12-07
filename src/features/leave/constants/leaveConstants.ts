import { LeaveType } from "../types/leave.types";
import { SpecialLeaveType, SpecialLeaveStatus } from "../types/specialLeave.types";

export const LEAVE_TYPE_KEYS: Record<number, string> = {
  [LeaveType.Annual]: "leave.typeAnnual",
  [LeaveType.Sick]: "leave.typeSick",
  [LeaveType.Emergency]: "leave.typeEmergency",
  [LeaveType.Unpaid]: "leave.typeUnpaid",
  [LeaveType.Maternity]: "leave.typeMaternity",
  [LeaveType.Paternity]: "leave.typePaternity",
  [LeaveType.BereavementFirstDegree]: "leave.typeBereavement1st",
  [LeaveType.BereavementSecondDegree]: "leave.typeBereavement2nd",
  [LeaveType.Marriage]: "leave.typeMarriage",
};

export const LEAVE_TYPE_OPTIONS = Object.entries(LEAVE_TYPE_KEYS).map(
  ([value, labelKey]) => ({ value: Number(value), labelKey }),
);

export const LEAVE_STATUS_KEYS: Record<number, string> = {
  1: "leave.statusPending",
  2: "leave.statusApproved",
  3: "leave.statusRejected",
  4: "leave.statusCancelled",
};

export const SPECIAL_LEAVE_TYPE_KEYS: Record<number, string> = {
  [SpecialLeaveType.Maternity]: "leave.typeMaternity",
  [SpecialLeaveType.Paternity]: "leave.typePaternity",
  [SpecialLeaveType.BereavementFirstDegree]: "leave.typeBereavement1st",
  [SpecialLeaveType.BereavementSecondDegree]: "leave.typeBereavement2nd",
  [SpecialLeaveType.Marriage]: "leave.typeMarriage",
};

export const SPECIAL_LEAVE_STATUS_KEYS: Record<number, string> = {
  [SpecialLeaveStatus.Pending]: "leave.statusPending",
  [SpecialLeaveStatus.Approved]: "leave.statusApproved",
  [SpecialLeaveStatus.Rejected]: "leave.statusRejected",
  [SpecialLeaveStatus.Cancelled]: "leave.statusCancelled",
};
