import { useId, useMemo, useState } from "react";

import AccessTime from "@mui/icons-material/AccessTime";
import FileDownload from "@mui/icons-material/FileDownload";
import PictureAsPdf from "@mui/icons-material/PictureAsPdf";
import Search from "@mui/icons-material/Search";
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDecimal, formatDate, formatTime, useTranslation } from "../../../app/i18n";
import {
  HEADER_HEIGHT,
  MOBILE_HEADER_HEIGHT,
} from "../../../app/layouts/shellLayout";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell, TableRegion } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { useDepartmentLookup } from "../../employee/hooks/useDepartmentLookup";
import { useOvertimeReport } from "../hooks/useOvertimeReports";
import type { OvertimeReportFilterDto } from "../types/attendance.types";
import {
  OvertimeType,
  OvertimeStatus,
  OvertimeSource,
} from "../types/attendance.types";
import {
  handleExportOvertimeReport,
  handleExportOvertimePdf,
} from "../utils/exportReports";
import { getOvertimeDepartmentName } from "../utils/overtime";

const OVERTIME_TYPE_LABELS: Record<OvertimeType, string> = {
  [OvertimeType.Normal]: "attendance.overtimeTypeNormal",
  [OvertimeType.Weekend]: "attendance.overtimeTypeWeekend",
  [OvertimeType.Holiday]: "attendance.overtimeTypeHoliday",
};

const OVERTIME_STATUS_LABELS: Record<OvertimeStatus, string> = {
  [OvertimeStatus.Pending]: "attendance.overtimeStatusPending",
  [OvertimeStatus.Approved]: "attendance.overtimeStatusApproved",
  [OvertimeStatus.Rejected]: "attendance.overtimeStatusRejected",
  [OvertimeStatus.Cancelled]: "attendance.overtimeStatusCancelled",
};

const OVERTIME_SOURCE_LABELS: Record<OvertimeSource, string> = {
  [OvertimeSource.Attendance]: "attendance.overtimeSourceAttendance",
  [OvertimeSource.Manual]: "attendance.overtimeSourceManual",
};

function getStatusColor(status: OvertimeStatus): "warning" | "success" | "error" | "default" {
  if (status === OvertimeStatus.Pending) return "warning";
  if (status === OvertimeStatus.Approved) return "success";
  if (status === OvertimeStatus.Rejected) return "error";
  return "default";
}

function formatHours(hours: number): string {
  if (hours === 0) return "0h";
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

function formatCurrency(amount: number): string {
  return formatDecimal(amount);
}

function formatDateTime(dt: string): string {
  try {
    const d = new Date(dt);
    return formatDate(d) + " " + formatTime(d, { hour: "2-digit", minute: "2-digit" });
  } catch {
    return dt;
  }
}

export function OvertimeReportsPage() {
  const { t, language } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const tableTitleId = useId();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.overtime.view,
  );
  // Employee / department lookups require `HR.Employee.View` /
  // `HR.Department.View`; roles holding only `HR.Overtime.View` get no filter
  // control instead of a permanently empty one.
  const canFilterByEmployee = hasPermission(
    currentUser?.permissions,
    permissions.employee.view,
  );
  const canFilterByDepartment = hasPermission(
    currentUser?.permissions,
    permissions.department.view,
  );

  const [employeeId, setEmployeeId] = useState<string>("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [sourceFilter, setSourceFilter] = useState<string>("");
  const [isPaidFilter, setIsPaidFilter] = useState<string>("");

  const [appliedEmployeeId, setAppliedEmployeeId] = useState<number | undefined>(undefined);
  const [appliedDepartmentId, setAppliedDepartmentId] = useState<number | undefined>(undefined);
  const [appliedDateFrom, setAppliedDateFrom] = useState<string | undefined>(undefined);
  const [appliedDateTo, setAppliedDateTo] = useState<string | undefined>(undefined);
  const [appliedType, setAppliedType] = useState<OvertimeType | undefined>(undefined);
  const [appliedStatus, setAppliedStatus] = useState<OvertimeStatus | undefined>(undefined);
  const [appliedSource, setAppliedSource] = useState<OvertimeSource | undefined>(undefined);
  const [appliedIsPaid, setAppliedIsPaid] = useState<boolean | undefined>(undefined);

  const [exporting, setExporting] = useState(false);

  const { data: employeeLookupData } = useEmployeeLookup();
  const { data: departmentLookupData } = useDepartmentLookup();
  const employees = employeeLookupData?.data ?? [];
  const departments = departmentLookupData?.data ?? [];

  const filter: OvertimeReportFilterDto = useMemo(
    () => ({
      employeeId: appliedEmployeeId,
      departmentId: appliedDepartmentId,
      fromDate: appliedDateFrom,
      toDate: appliedDateTo,
      type: appliedType,
      status: appliedStatus,
      source: appliedSource,
      isPaid: appliedIsPaid,
    }),
    [appliedEmployeeId, appliedDepartmentId, appliedDateFrom, appliedDateTo, appliedType, appliedStatus, appliedSource, appliedIsPaid],
  );

  const { data, isLoading, isError, error: errorObj } = useOvertimeReport(filter, canView);

  const items = data?.data?.overtimes ?? [];

  async function handleExportXlsx() {
    if (exporting) return;
    setExporting(true);
    try {
      await handleExportOvertimeReport(filter);
      showSuccess(t("attendance.performance.exportSuccess"));
    } catch {
      showError(t("attendance.performance.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdf() {
    if (exporting) return;
    setExporting(true);
    try {
      await handleExportOvertimePdf(filter);
      showSuccess(t("attendance.performance.exportSuccess"));
    } catch {
      showError(t("attendance.performance.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  function handleApplyFilters() {
    setAppliedEmployeeId(employeeId ? Number(employeeId) : undefined);
    setAppliedDepartmentId(departmentId ? Number(departmentId) : undefined);
    setAppliedDateFrom(dateFrom || undefined);
    setAppliedDateTo(dateTo || undefined);
    setAppliedType(typeFilter ? (typeFilter as OvertimeType) : undefined);
    setAppliedStatus(statusFilter ? (statusFilter as OvertimeStatus) : undefined);
    setAppliedSource(sourceFilter ? (sourceFilter as OvertimeSource) : undefined);
    setAppliedIsPaid(isPaidFilter === "" ? undefined : isPaidFilter === "true");
  }

  function handleResetFilters() {
    setEmployeeId("");
    setDepartmentId("");
    setDateFrom("");
    setDateTo("");
    setTypeFilter("");
    setStatusFilter("");
    setSourceFilter("");
    setIsPaidFilter("");
    setAppliedEmployeeId(undefined);
    setAppliedDepartmentId(undefined);
    setAppliedDateFrom(undefined);
    setAppliedDateTo(undefined);
    setAppliedType(undefined);
    setAppliedStatus(undefined);
    setAppliedSource(undefined);
    setAppliedIsPaid(undefined);
  }

  const hasActiveFilters =
    employeeId || departmentId || dateFrom || dateTo || typeFilter || statusFilter || sourceFilter || isPaidFilter;

  if (!canView) {
    return (
      <PageShell>
        <PageHeader
          titleId={tableTitleId}
          title={t("attendance.reports.overtimeReport")}
          subtitle={t("attendance.reports.overtimeReportDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("attendance.overtime.title"), to: "/attendance/overtime" },
            { label: t("attendance.reports.overtimeReport") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        titleId={tableTitleId}
        title={t("attendance.reports.overtimeReport")}
        subtitle={t("attendance.reports.overtimeReportDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("attendance.overtime.title"), to: "/attendance/overtime" },
          { label: t("attendance.reports.overtimeReport") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              size="small"
              aria-busy={exporting}
              startIcon={exporting ? <CircularProgress size={16} /> : <FileDownload />}
              onClick={handleExportXlsx}
              disabled={exporting || items.length === 0}
            >
              {t("attendance.performance.exportReport")}
            </Button>
            <Button
              variant="outlined"
              size="small"
              color="error"
              aria-busy={exporting}
              startIcon={exporting ? <CircularProgress size={16} /> : <PictureAsPdf />}
              onClick={handleExportPdf}
              disabled={exporting || items.length === 0}
            >
              PDF
            </Button>
          </Box>
        }
      />

      {/* ── Filters ── */}
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          mb: 2,
          // Pins directly beneath the sticky TopBar (window is the
          // scrollport) on an opaque surface, below `zIndex.appBar`.
          position: "sticky",
          top: { xs: MOBILE_HEADER_HEIGHT, sm: HEADER_HEIGHT },
          zIndex: (theme) => theme.zIndex.appBar - 1,
          backgroundColor: "background.paper",
        }}
      >
        <FilterBar
          sx={{ alignItems: "center" }}
          label={t("attendance.reports.overtimeReport")}
          actions={
            <>
              <Button
                variant="outlined"
                size="small"
                onClick={handleResetFilters}
                disabled={!hasActiveFilters}
                sx={{ color: "text.secondary" }}
              >
                {t("common.clear")}
              </Button>
              <Button
                variant="contained"
                size="small"
                onClick={handleApplyFilters}
                startIcon={<Search />}
              >
                {t("common.apply")}
              </Button>
            </>
          }
        >
          {canFilterByEmployee && (
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>{t("attendance.employee")}</InputLabel>
              <Select
                value={employeeId}
                label={t("attendance.employee")}
                onChange={(e) => setEmployeeId(e.target.value)}
                sx={{ backgroundColor: "background.default" }}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                {employees.map((emp) => (
                  <MenuItem key={emp.value} value={emp.value}>
                    {emp.text}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          {canFilterByDepartment && (
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>{t("attendance.department")}</InputLabel>
              <Select
                value={departmentId}
                label={t("attendance.department")}
                onChange={(e) => setDepartmentId(e.target.value)}
                sx={{ backgroundColor: "background.default" }}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                {departments.map((dept) => (
                  <MenuItem key={dept.value} value={dept.value}>
                    {dept.text}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          <TextField
            size="small"
            type="date"
            label={t("attendance.dateFrom")}
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            sx={{ minWidth: 150 }}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          <TextField
            size="small"
            type="date"
            label={t("attendance.dateTo")}
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            sx={{ minWidth: 150 }}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          <FormControl size="small" sx={{ minWidth: 130 }}>
            <InputLabel>{t("attendance.reports.overtimeType")}</InputLabel>
            <Select
              value={typeFilter}
              label={t("attendance.reports.overtimeType")}
              onChange={(e) => setTypeFilter(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {Object.entries(OVERTIME_TYPE_LABELS).map(([val, labelKey]) => (
                <MenuItem key={val} value={val}>
                  {t(labelKey)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 130 }}>
            <InputLabel>{t("attendance.status")}</InputLabel>
            <Select
              value={statusFilter}
              label={t("attendance.status")}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {Object.entries(OVERTIME_STATUS_LABELS).map(([val, labelKey]) => (
                <MenuItem key={val} value={val}>
                  {t(labelKey)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 130 }}>
            <InputLabel>{t("attendance.reports.overtimeSource")}</InputLabel>
            <Select
              value={sourceFilter}
              label={t("attendance.reports.overtimeSource")}
              onChange={(e) => setSourceFilter(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {Object.entries(OVERTIME_SOURCE_LABELS).map(([val, labelKey]) => (
                <MenuItem key={val} value={val}>
                  {t(labelKey)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 100 }}>
            <InputLabel>{t("attendance.reports.isPaid")}</InputLabel>
            <Select
              value={isPaidFilter}
              label={t("attendance.reports.isPaid")}
              onChange={(e) => setIsPaidFilter(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              <MenuItem value="true">{t("common.yes")}</MenuItem>
              <MenuItem value="false">{t("common.no")}</MenuItem>
            </Select>
          </FormControl>
        </FilterBar>
      </Card>

      {/* ── Table ── */}
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        {isLoading && <LoadingSkeleton rows={5} columns={11} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={errorObj?.message ?? t("attendance.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && items.length === 0 && (
          <EmptyState
            icon={<AccessTime sx={{ fontSize: "3rem" }} />}
            title={t("attendance.reports.noData")}
            description={t("attendance.reports.noDataDescription")}
          />
        )}

        {!isLoading && !isError && items.length > 0 && (
          <TableRegion labelId={tableTitleId}>
            <Table size={isMobile ? "small" : "medium"} sx={{ minWidth: { xs: 800, sm: 1100 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("attendance.employee")}</TableCell>
                  <TableCell>{t("attendance.department")}</TableCell>
                  <TableCell>{t("attendance.reports.startDateTime")}</TableCell>
                  <TableCell>{t("attendance.reports.endDateTime")}</TableCell>
                  <TableCell align="right">{t("attendance.reports.overtimeHours")}</TableCell>
                  <TableCell align="right">{t("attendance.reports.overtimeRate")}</TableCell>
                  <TableCell align="right">{t("attendance.reports.overtimeAmount")}</TableCell>
                  <TableCell>{t("attendance.reports.overtimeType")}</TableCell>
                  <TableCell>{t("attendance.reports.overtimeSource")}</TableCell>
                  <TableCell>{t("attendance.status")}</TableCell>
                  <TableCell>{t("attendance.reports.isPaid")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {item.employeeName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {getOvertimeDepartmentName(item, language) ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>
                        {formatDateTime(item.startDateTime)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>
                        {formatDateTime(item.endDateTime)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums", color: "primary.main" }}
                      >
                        {formatHours(item.totalHours)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                        {item.multiplier}x
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                        {formatCurrency(item.amount)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={t(OVERTIME_TYPE_LABELS[item.type] ?? "attendance.reports.overtimeType")}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 500, fontSize: "0.6875rem", height: 22 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={t(OVERTIME_SOURCE_LABELS[item.source] ?? "attendance.reports.overtimeSource")}
                        size="small"
                        variant="outlined"
                        color="info"
                        sx={{ fontWeight: 500, fontSize: "0.6875rem", height: 22 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={t(OVERTIME_STATUS_LABELS[item.status] ?? "attendance.status")}
                        size="small"
                        color={getStatusColor(item.status)}
                        variant="outlined"
                        sx={{ fontWeight: 500, fontSize: "0.6875rem", height: 22 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={item.isPaid ? t("common.yes") : t("common.no")}
                        size="small"
                        variant="outlined"
                        color={item.isPaid ? "success" : "default"}
                        sx={{ fontWeight: 500, fontSize: "0.6875rem", height: 22 }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </Card>
    </PageShell>
  );
}
