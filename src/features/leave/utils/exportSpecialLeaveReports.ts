import type { SpecialLeaveReportFilterDto } from "../types/specialLeave.types";
import {
  exportSpecialLeaveReport,
  exportSpecialLeaveSummary,
  exportSpecialLeaveReportPdf,
  exportSpecialLeaveSummaryPdf,
} from "../api/leaveApi";
import {
  triggerDownload,
  sanitizeFilename,
} from "../../../utils/downloadUtils";

function buildFilterSuffix(filter: SpecialLeaveReportFilterDto): string {
  const parts: string[] = [];
  if (filter.departmentId) parts.push(`Dept-${filter.departmentId}`);
  if (filter.employeeId) parts.push(`Emp-${filter.employeeId}`);
  if (filter.year) parts.push(`Year-${filter.year}`);
  if (filter.fromDate) parts.push(`From-${filter.fromDate}`);
  if (filter.toDate) parts.push(`To-${filter.toDate}`);
  return parts.length > 0 ? `-${sanitizeFilename(parts.join("-"))}` : "";
}

export async function handleExportSpecialLeaveReport(
  filter: SpecialLeaveReportFilterDto,
): Promise<void> {
  const blob = await exportSpecialLeaveReport(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `SpecialLeaveReport${suffix}.xlsx`);
}

export async function handleExportSpecialLeaveSummary(
  filter: SpecialLeaveReportFilterDto,
): Promise<void> {
  const blob = await exportSpecialLeaveSummary(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `SpecialLeaveSummary${suffix}.xlsx`);
}

export async function handleExportSpecialLeaveReportPdf(
  filter: SpecialLeaveReportFilterDto,
): Promise<void> {
  const blob = await exportSpecialLeaveReportPdf(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `SpecialLeaveReport${suffix}.pdf`);
}

export async function handleExportSpecialLeaveSummaryPdf(
  filter: SpecialLeaveReportFilterDto,
): Promise<void> {
  const blob = await exportSpecialLeaveSummaryPdf(filter);
  const suffix = buildFilterSuffix(filter);
  triggerDownload(blob, `SpecialLeaveSummary${suffix}.pdf`);
}
