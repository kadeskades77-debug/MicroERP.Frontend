import * as XLSX from "xlsx";

import type {
  AttendancePerformanceSummaryDto,
  DepartmentPerformanceSummaryDto,
  AttendancePerformanceDto,
  TopPerformanceEmployeeDto,
} from "../types/attendance.types";

// ── Column definitions per context ────────────────────────────

interface ColumnDef<T> {
  headerKey: string;
  accessor: (row: T) => string | number | null;
  width?: number;
}

function employeeSummaryColumns(): ColumnDef<AttendancePerformanceSummaryDto>[] {
  return [
    { headerKey: "employee", accessor: (r) => r.employeeName, width: 25 },
    { headerKey: "score", accessor: (r) => r.attendanceScore, width: 12 },
    { headerKey: "presentDays", accessor: (r) => r.presentDays, width: 12 },
    { headerKey: "absentDays", accessor: (r) => r.absentDays, width: 12 },
    { headerKey: "partialAttendance", accessor: (r) => r.partialAttendanceDays, width: 14 },
    { headerKey: "lateMinutes", accessor: (r) => r.totalLateMinutes, width: 14 },
    { headerKey: "lostTimeMinutes", accessor: (r) => r.totalLostTimeMinutes, width: 16 },
    { headerKey: "earlyLeaveDays", accessor: (r) => r.earlyLeaveDays, width: 14 },
    { headerKey: "annualLeave", accessor: (r) => r.annualLeaveDays, width: 14 },
    { headerKey: "sickLeave", accessor: (r) => r.sickLeaveDays, width: 14 },
    { headerKey: "unpaidLeave", accessor: (r) => r.unpaidLeaveDays, width: 14 },
    { headerKey: "penaltyPoints", accessor: (r) => r.totalPenaltyPoints, width: 14 },
  ];
}

function departmentSummaryColumns(): ColumnDef<DepartmentPerformanceSummaryDto>[] {
  return [
    { headerKey: "department", accessor: (r) => r.departmentName, width: 25 },
    { headerKey: "employeesCount", accessor: (r) => r.employeesCount, width: 14 },
    { headerKey: "score", accessor: (r) => r.averageScore, width: 14 },
    { headerKey: "totalPresentDays", accessor: (r) => r.totalPresentDays, width: 16 },
    { headerKey: "totalAbsentDays", accessor: (r) => r.totalAbsentDays, width: 16 },
    { headerKey: "totalPartialDays", accessor: (r) => r.totalPartialAttendanceDays, width: 16 },
    { headerKey: "lateMinutes", accessor: (r) => r.totalLateMinutes, width: 14 },
    { headerKey: "lostTimeMinutes", accessor: (r) => r.totalLostTimeMinutes, width: 16 },
    { headerKey: "totalEarlyLeaveMinutes", accessor: (r) => r.totalEarlyLeaveMinutes, width: 18 },
    { headerKey: "annualLeave", accessor: (r) => r.totalAnnualLeaveDays, width: 14 },
    { headerKey: "sickLeave", accessor: (r) => r.totalSickLeaveDays, width: 14 },
    { headerKey: "unpaidLeave", accessor: (r) => r.totalUnpaidLeaveDays, width: 14 },
    { headerKey: "penaltyPoints", accessor: (r) => r.totalPenaltyPoints, width: 14 },
  ];
}

function employeeDetailColumns(): ColumnDef<AttendancePerformanceDto>[] {
  return [
    { headerKey: "employee", accessor: (r) => r.employeeName, width: 25 },
    { headerKey: "period", accessor: (r) => `${r.year}-${String(r.month).padStart(2, "0")}`, width: 14 },
    { headerKey: "score", accessor: (r) => r.attendanceScore, width: 12 },
    { headerKey: "presentDays", accessor: (r) => r.presentDays, width: 12 },
    { headerKey: "absentDays", accessor: (r) => r.absentDays, width: 12 },
    { headerKey: "partialAttendance", accessor: (r) => r.partialAttendanceDays, width: 14 },
    { headerKey: "missingCheckIn", accessor: (r) => r.missingCheckInCount, width: 16 },
    { headerKey: "missingCheckOut", accessor: (r) => r.missingCheckOutCount, width: 16 },
    { headerKey: "earlyLeaveDays", accessor: (r) => r.earlyLeaveDays, width: 14 },
    { headerKey: "lateMinutes", accessor: (r) => r.totalLateMinutes, width: 14 },
    { headerKey: "lostTimeMinutes", accessor: (r) => r.totalLostTimeMinutes, width: 16 },
    { headerKey: "totalEarlyLeaveMinutes", accessor: (r) => r.totalEarlyLeaveMinutes, width: 18 },
    { headerKey: "annualLeave", accessor: (r) => r.annualLeaveDays, width: 14 },
    { headerKey: "sickLeave", accessor: (r) => r.sickLeaveDays, width: 14 },
    { headerKey: "unpaidLeave", accessor: (r) => r.unpaidLeaveDays, width: 14 },
    { headerKey: "penaltyPoints", accessor: (r) => r.totalPenaltyPoints, width: 14 },
    { headerKey: "notes", accessor: (r) => r.notes ?? "", width: 30 },
  ];
}

function departmentDetailColumns(): ColumnDef<DepartmentPerformanceSummaryDto>[] {
  return [
    { headerKey: "department", accessor: (r) => r.departmentName, width: 25 },
    { headerKey: "employeesCount", accessor: (r) => r.employeesCount, width: 14 },
    { headerKey: "score", accessor: (r) => r.averageScore, width: 14 },
    { headerKey: "totalPresentDays", accessor: (r) => r.totalPresentDays, width: 16 },
    { headerKey: "totalAbsentDays", accessor: (r) => r.totalAbsentDays, width: 16 },
    { headerKey: "totalPartialDays", accessor: (r) => r.totalPartialAttendanceDays, width: 16 },
    { headerKey: "lateMinutes", accessor: (r) => r.totalLateMinutes, width: 14 },
    { headerKey: "lostTimeMinutes", accessor: (r) => r.totalLostTimeMinutes, width: 16 },
    { headerKey: "totalEarlyLeaveMinutes", accessor: (r) => r.totalEarlyLeaveMinutes, width: 18 },
    { headerKey: "earlyLeaveDays", accessor: (r) => r.totalEarlyLeaveDays, width: 16 },
    { headerKey: "annualLeave", accessor: (r) => r.totalAnnualLeaveDays, width: 14 },
    { headerKey: "sickLeave", accessor: (r) => r.totalSickLeaveDays, width: 14 },
    { headerKey: "unpaidLeave", accessor: (r) => r.totalUnpaidLeaveDays, width: 14 },
    { headerKey: "penaltyPoints", accessor: (r) => r.totalPenaltyPoints, width: 14 },
  ];
}

// ── Generic sheet builder ─────────────────────────────────────

function buildSheet<T>(
  columns: ColumnDef<T>[],
  data: T[],
  t: (key: string) => string,
  subtitle?: string,
): XLSX.WorkSheet {
  const headerRow = columns.map((c) => t(`attendance.performance.${c.headerKey}`));
  const dataRows = data.map((row) =>
    columns.map((c) => {
      const v = c.accessor(row);
      return v === null || v === undefined ? "" : v;
    }),
  );

  const aoa: (string | number)[][] = subtitle
    ? [[subtitle], headerRow, ...dataRows]
    : [headerRow, ...dataRows];

  const ws = XLSX.utils.aoa_to_sheet(aoa);

  // Set column widths
  ws["!cols"] = columns.map((c) => ({ wch: c.width ?? 15 }));

  // Merge subtitle row across all columns when present
  if (subtitle) {
    ws["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: columns.length - 1 } },
    ];
  }

  return ws;
}

// ── Filename sanitiser ────────────────────────────────────────

function sanitizeFilename(name: string): string {
  return name.replace(/[<>:"/\\|?*]/g, "_").trim();
}

// ── Public: Export Performance Report ─────────────────────────
// Exports Employee Summary + Department Summary as two sheets.

export function exportPerformanceReport({
  empSummary,
  deptSummary,
  topEmployees,
  lowEmployees,
  year,
  month,
  t,
}: {
  empSummary: AttendancePerformanceSummaryDto[];
  deptSummary: DepartmentPerformanceSummaryDto[];
  topEmployees: TopPerformanceEmployeeDto[];
  lowEmployees: TopPerformanceEmployeeDto[];
  year: number;
  month: number;
  t: (key: string) => string;
}): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Employee Summary
  if (empSummary.length > 0) {
    const ws = buildSheet(employeeSummaryColumns(), empSummary, t);
    XLSX.utils.book_append_sheet(wb, ws, t("attendance.performance.employeeSummary"));
  }

  // Sheet 2: Department Summary
  if (deptSummary.length > 0) {
    const ws = buildSheet(departmentSummaryColumns(), deptSummary, t);
    XLSX.utils.book_append_sheet(wb, ws, t("attendance.performance.departmentPerformance"));
  }

  // Sheet 3: Top Performers
  if (topEmployees.length > 0) {
    const topCols: ColumnDef<TopPerformanceEmployeeDto>[] = [
      { headerKey: "employee", accessor: (r) => r.employeeName, width: 25 },
      { headerKey: "department", accessor: (r) => r.departmentName, width: 20 },
      { headerKey: "score", accessor: (r) => r.attendanceScore, width: 12 },
      { headerKey: "attendanceRate", accessor: (r) => r.attendanceRate, width: 14 },
      { headerKey: "punctualityRate", accessor: (r) => r.punctualityRate, width: 14 },
    ];
    const monthStr2 = String(month).padStart(2, "0");
    const topSubtitle = `Top ${topEmployees.length} — ${t("attendance.performance.topPerformers")} (${year}-${monthStr2})`;
    const ws = buildSheet(topCols, topEmployees, t, topSubtitle);
    XLSX.utils.book_append_sheet(wb, ws, t("attendance.performance.topPerformers"));
  }

  // Sheet 4: Lowest Performers
  if (lowEmployees.length > 0) {
    const lowCols: ColumnDef<TopPerformanceEmployeeDto>[] = [
      { headerKey: "employee", accessor: (r) => r.employeeName, width: 25 },
      { headerKey: "department", accessor: (r) => r.departmentName, width: 20 },
      { headerKey: "score", accessor: (r) => r.attendanceScore, width: 12 },
      { headerKey: "attendanceRate", accessor: (r) => r.attendanceRate, width: 14 },
      { headerKey: "punctualityRate", accessor: (r) => r.punctualityRate, width: 14 },
    ];
    const monthStr2 = String(month).padStart(2, "0");
    const lowSubtitle = `${t("attendance.performance.lowestPerformers")} — Top ${lowEmployees.length} (${year}-${monthStr2})`;
    const ws = buildSheet(lowCols, lowEmployees, t, lowSubtitle);
    XLSX.utils.book_append_sheet(wb, ws, t("attendance.performance.lowestPerformers"));
  }

  const monthStr = String(month).padStart(2, "0");
  const filename = `Attendance_Performance_${year}_${monthStr}.xlsx`;

  XLSX.writeFile(wb, filename);
}

// ── Public: Export Employee Performance Detail ────────────────

export function exportEmployeePerformance({
  performance,
  history,
  year,
  month,
  t,
}: {
  performance: AttendancePerformanceDto | null;
  history: AttendancePerformanceDto[];
  year: number;
  month: number;
  t: (key: string) => string;
}): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Current Month Detail
  if (performance) {
    const ws = buildSheet(employeeDetailColumns(), [performance], t);
    XLSX.utils.book_append_sheet(wb, ws, t("attendance.performance.employeePerformance"));
  }

  // Sheet 2: History
  if (history.length > 0) {
    const ws = buildSheet(employeeDetailColumns(), history, t);
    XLSX.utils.book_append_sheet(wb, ws, t("attendance.performance.performanceHistory"));
  }

  const safeName = performance
    ? sanitizeFilename(performance.employeeName)
    : "Employee";
  const monthStr = String(month).padStart(2, "0");
  const filename = `Employee_Performance_${safeName}_${year}_${monthStr}.xlsx`;

  XLSX.writeFile(wb, filename);
}

// ── Public: Export Department Performance Detail ──────────────

export function exportDepartmentPerformance({
  selectedDepartment,
  allDepartments,
  year,
  month,
  t,
}: {
  selectedDepartment: DepartmentPerformanceSummaryDto | null;
  allDepartments: DepartmentPerformanceSummaryDto[];
  year: number;
  month: number;
  t: (key: string) => string;
}): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Selected Department Detail
  if (selectedDepartment) {
    const ws = buildSheet(departmentDetailColumns(), [selectedDepartment], t);
    XLSX.utils.book_append_sheet(wb, ws, t("attendance.performance.departmentPerformanceDetail"));
  }

  // Sheet 2: All Departments Comparison
  if (allDepartments.length > 0) {
    const ws = buildSheet(departmentSummaryColumns(), allDepartments, t);
    XLSX.utils.book_append_sheet(wb, ws, t("attendance.performance.departmentComparisons"));
  }

  const safeName = selectedDepartment
    ? sanitizeFilename(selectedDepartment.departmentName)
    : "Department";
  const monthStr = String(month).padStart(2, "0");
  const filename = `Department_Performance_${safeName}_${year}_${monthStr}.xlsx`;

  XLSX.writeFile(wb, filename);
}
