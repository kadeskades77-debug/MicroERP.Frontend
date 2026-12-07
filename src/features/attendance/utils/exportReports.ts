import type {
  AttendanceReportFilterDto,
  LateAttendanceFilterDto,
  AbsentAttendanceFilterDto,
  OvertimeReportFilterDto,
} from "../types/attendance.types";
import {
  exportAttendanceReport,
  exportLateReport,
  exportAbsentReport,
  exportTopLateEmployees,
  exportTopAbsentEmployees,
  exportOvertimeReport,
  exportOvertimePdf,
  exportOvertimeEmployeeReport,
} from "../api/attendanceApi";

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function sanitizeFilename(name: string): string {
  return name.replace(/[<>:"/\\|?*]/g, "_").trim();
}

function buildFilterSuffix(params: Record<string, unknown>): string {
  const parts: string[] = [];
  if (params.departmentName) parts.push(`Department-${sanitizeFilename(String(params.departmentName))}`);
  if (params.employeeName) parts.push(`Employee-${sanitizeFilename(String(params.employeeName))}`);
  if (params.dateFrom) parts.push(`From-${params.dateFrom}`);
  if (params.dateTo) parts.push(`To-${params.dateTo}`);
  return parts.length > 0 ? `-${parts.join("-")}` : "";
}

function buildOvertimeFilterSuffix(params: OvertimeReportFilterDto): string {
  const parts: string[] = [];
  if (params.departmentId != null) parts.push(`Department-${params.departmentId}`);
  if (params.employeeId != null) parts.push(`Employee-${params.employeeId}`);
  if (params.fromDate) parts.push(`From-${params.fromDate}`);
  if (params.toDate) parts.push(`To-${params.toDate}`);
  return parts.length > 0 ? `-${parts.join("-")}` : "";
}

// ── Attendance Report Exports ────────────────────────────────

export async function handleExportAttendanceReport(
  filter: AttendanceReportFilterDto,
): Promise<void> {
  const blob = await exportAttendanceReport(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `AttendanceReport${suffix}.xlsx`);
}

export async function handleExportLateReport(
  filter: LateAttendanceFilterDto,
): Promise<void> {
  const blob = await exportLateReport(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `LateReport${suffix}.xlsx`);
}

export async function handleExportAbsentReport(
  filter: AbsentAttendanceFilterDto,
): Promise<void> {
  const blob = await exportAbsentReport(filter);
  const suffix = buildFilterSuffix(filter as Record<string, unknown>);
  triggerDownload(blob, `AbsentReport${suffix}.xlsx`);
}

export async function handleExportTopLateEmployees(
  from?: string,
  to?: string,
  top?: number,
): Promise<void> {
  const blob = await exportTopLateEmployees(from, to, top);
  triggerDownload(blob, `TopLateEmployees.xlsx`);
}

export async function handleExportTopAbsentEmployees(
  from?: string,
  to?: string,
  top?: number,
): Promise<void> {
  const blob = await exportTopAbsentEmployees(from, to, top);
  triggerDownload(blob, `TopAbsentEmployees.xlsx`);
}

// ── Overtime Report Exports ──────────────────────────────────

export async function handleExportOvertimeReport(
  filter: OvertimeReportFilterDto,
): Promise<void> {
  const blob = await exportOvertimeReport(filter);
  const suffix = buildOvertimeFilterSuffix(filter);
  triggerDownload(blob, `OvertimeReport${suffix}.xlsx`);
}

export async function handleExportOvertimePdf(
  filter: OvertimeReportFilterDto,
): Promise<void> {
  const blob = await exportOvertimePdf(filter);
  const suffix = buildOvertimeFilterSuffix(filter);
  triggerDownload(blob, `OvertimeReport${suffix}.pdf`);
}

export async function handleExportOvertimeEmployeeReport(
  filter: OvertimeReportFilterDto,
): Promise<void> {
  const blob = await exportOvertimeEmployeeReport(filter);
  const suffix = buildOvertimeFilterSuffix(filter);
  triggerDownload(blob, `OvertimeEmployeeReport${suffix}.xlsx`);
}
