import type { LeaveBalanceReportFilterDto } from "../types/leave.types";
import {
  exportLeaveBalanceReport,
  exportLeaveBalanceSummaryReport,
  exportLeaveBalanceReportPdf,
  exportLeaveBalanceSummaryReportPdf,
} from "../api/leaveApi";
import {
  triggerDownload,
  sanitizeFilename,
} from "../../../utils/downloadUtils";

function buildFilterSuffix(filter: LeaveBalanceReportFilterDto): string {
  const parts: string[] = [];
  if (filter.departmentId) parts.push(`Dept-${filter.departmentId}`);
  if (filter.employeeId) parts.push(`Emp-${filter.employeeId}`);
  if (filter.year) parts.push(`Year-${filter.year}`);
  if (filter.leaveType) parts.push(`Type-${filter.leaveType}`);
  return parts.length > 0 ? `-${sanitizeFilename(parts.join("-"))}` : "";
}

export async function handleExportLeaveBalances(
  filter: LeaveBalanceReportFilterDto,
): Promise<void> {
  const blob = await exportLeaveBalanceReport(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `LeaveBalances${suffix}.xlsx`);
}

export async function handleExportLeaveBalancesPdf(
  filter: LeaveBalanceReportFilterDto,
): Promise<void> {
  const blob = await exportLeaveBalanceReportPdf(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `LeaveBalances${suffix}.pdf`);
}

export async function handleExportLeaveBalanceSummary(
  filter: LeaveBalanceReportFilterDto,
): Promise<void> {
  const blob = await exportLeaveBalanceSummaryReport(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `LeaveBalanceSummary${suffix}.xlsx`);
}

export async function handleExportLeaveBalanceSummaryPdf(
  filter: LeaveBalanceReportFilterDto,
): Promise<void> {
  const blob = await exportLeaveBalanceSummaryReportPdf(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `LeaveBalanceSummary${suffix}.pdf`);
}
