import { useMemo, useId, useState } from "react";

import CheckCircle from "@mui/icons-material/CheckCircle";
import Cancel from "@mui/icons-material/Cancel";
import Pending from "@mui/icons-material/Pending";
import EventNote from "@mui/icons-material/EventNote";
import TrendingUp from "@mui/icons-material/TrendingUp";
import Warning from "@mui/icons-material/Warning";
import FileDownload from "@mui/icons-material/FileDownload";
import PictureAsPdf from "@mui/icons-material/PictureAsPdf";
import ClearAll from "@mui/icons-material/ClearAll";
import {
  Box,
  Button,
  Card,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha, lighten } from "@mui/material/styles";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell, StatCard, StatusBadge, TableRegion } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { useDepartmentLookup} from "../../employee/hooks/useDepartmentLookup";
import { getLocalizedName } from "../../employee/types/employee.types";
import { useSpecialLeaveReports } from "../hooks/useSpecialLeaveReports";
import { useSpecialLeaveSummary } from "../hooks/useSpecialLeaveSummary";
import {
  SpecialLeaveStatus,
  SpecialLeaveType,
} from "../types/specialLeave.types";
import type { SpecialLeaveReportFilterDto } from "../types/specialLeave.types";
import { buildYearRange } from "../../../utils/buildYearRange";
import {
  SPECIAL_LEAVE_TYPE_KEYS,
  SPECIAL_LEAVE_STATUS_KEYS,
} from "../constants/leaveConstants";
import { getStatusVariant } from "../utils/leaveUtils";
import {
  handleExportSpecialLeaveReport,
  handleExportSpecialLeaveSummary,
  handleExportSpecialLeaveReportPdf,
  handleExportSpecialLeaveSummaryPdf,
} from "../utils/exportSpecialLeaveReports";

export function SpecialLeaveReportsPage() {
  const { t, language } = useTranslation();
  const { currentUser } = useAuthStore();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const tableTitleId = useId();
  const { showSuccess, showError } = useSnackbar();

  const accent = (main: string) => (isDark ? lighten(main, 0.3) : main);
  const accentTint = (main: string) => alpha(main, isDark ? 0.3 : 0.1);
  const kpiAccent = (main: string) => ({
    color: accent(main),
    lightColor: accentTint(main),
  });

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.specialLeaveView,
  );

  const currentYear = new Date().getFullYear();
  const yearOptions = buildYearRange();

  const [employeeId, setEmployeeId] = useState<string>("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [leaveType, setLeaveType] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [year, setYear] = useState<number>(currentYear);
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [exporting, setExporting] = useState(false);

  const filter: SpecialLeaveReportFilterDto = useMemo(
    () => ({
      ...(employeeId ? { employeeId: Number(employeeId) } : {}),
      ...(departmentId ? { departmentId: Number(departmentId) } : {}),
      ...(leaveType
        ? { type: Number(leaveType) as SpecialLeaveType }
        : {}),
      ...(status
        ? { status: Number(status) as SpecialLeaveStatus }
        : {}),
      ...(year ? { year } : {}),
      ...(fromDate ? { fromDate } : {}),
      ...(toDate ? { toDate } : {}),
    }),
    [employeeId, departmentId, leaveType, status, year, fromDate, toDate],
  );

  const {
    data: reportsData,
    isLoading: reportsLoading,
    isError: reportsError,
    error: reportsErrorObj,
  } = useSpecialLeaveReports(filter);
  const {
    data: summaryData,
    isLoading: summaryLoading,
    isError: summaryError,
    error: summaryErrorObj,
  } = useSpecialLeaveSummary(filter);

  const { data: employeeLookupData } = useEmployeeLookup();
  const { data: departmentLookupData } = useDepartmentLookup();

  const employees = employeeLookupData?.data ?? [];
  const departments = departmentLookupData?.data ?? [];
  const reports = reportsData ?? [];
  const summary = summaryData;

  const hasActiveFilters =
    employeeId || departmentId || leaveType || status || fromDate || toDate;

  function handleResetFilters() {
    setEmployeeId("");
    setDepartmentId("");
    setLeaveType("");
    setStatus("");
    setYear(currentYear);
    setFromDate("");
    setToDate("");
  }

  async function handleExportExcelReport() {
    if (exporting) return;
    setExporting(true);
    try {
      await handleExportSpecialLeaveReport(filter);
      showSuccess(t("attendance.performance.exportSuccess"));
    } catch {
      showError(t("attendance.performance.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportExcelSummary() {
    if (exporting) return;
    setExporting(true);
    try {
      await handleExportSpecialLeaveSummary(filter);
      showSuccess(t("attendance.performance.exportSuccess"));
    } catch {
      showError(t("attendance.performance.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdfReport() {
    if (exporting) return;
    setExporting(true);
    try {
      await handleExportSpecialLeaveReportPdf(filter);
      showSuccess(t("attendance.performance.exportSuccess"));
    } catch {
      showError(t("attendance.performance.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdfSummary() {
    if (exporting) return;
    setExporting(true);
    try {
      await handleExportSpecialLeaveSummaryPdf(filter);
      showSuccess(t("attendance.performance.exportSuccess"));
    } catch {
      showError(t("attendance.performance.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  if (!canView) {
    return (
      <PageShell>
        <PageHeader
          titleId={tableTitleId}
          title={t("specialLeaveReports.title")}
          subtitle={t("specialLeaveReports.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("navigation.reports"), to: "/attendance/reports" },
            { label: t("specialLeaveReports.title") },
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
        title={t("specialLeaveReports.title")}
        subtitle={t("specialLeaveReports.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("navigation.reports"), to: "/attendance/reports" },
          { label: t("specialLeaveReports.title") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Tooltip title={t("specialLeaveReports.exportReport")}>
              <span>
                <Button
                  variant="outlined"
                  size="small"
                  aria-busy={exporting}
                  startIcon={exporting ? <CircularProgress size={16} /> : <FileDownload />}
                  onClick={handleExportExcelReport}
                  disabled={exporting || reports.length === 0}
                >
                  {t("specialLeaveReports.exportReport")}
                </Button>
              </span>
            </Tooltip>
            <Tooltip title={t("specialLeaveReports.exportSummary")}>
              <span>
                <Button
                  variant="outlined"
                  size="small"
                  aria-busy={exporting}
                  startIcon={exporting ? <CircularProgress size={16} /> : <FileDownload />}
                  onClick={handleExportExcelSummary}
                  disabled={exporting || reports.length === 0}
                >
                  {t("specialLeaveReports.exportSummary")}
                </Button>
              </span>
            </Tooltip>
            <Tooltip title={t("specialLeaveReports.exportReportPdf")}>
              <span>
                <Button
                  variant="outlined"
                  size="small"
                  color="error"
                  aria-busy={exporting}
                  startIcon={exporting ? <CircularProgress size={16} /> : <PictureAsPdf />}
                  onClick={handleExportPdfReport}
                  disabled={exporting || reports.length === 0}
                >
                  {t("specialLeaveReports.exportReportPdf")}
                </Button>
              </span>
            </Tooltip>
            <Tooltip title={t("specialLeaveReports.exportSummaryPdf")}>
              <span>
                <Button
                  variant="outlined"
                  size="small"
                  color="error"
                  aria-busy={exporting}
                  startIcon={exporting ? <CircularProgress size={16} /> : <PictureAsPdf />}
                  onClick={handleExportPdfSummary}
                  disabled={exporting || reports.length === 0}
                >
                  {t("specialLeaveReports.exportSummaryPdf")}
                </Button>
              </span>
            </Tooltip>
          </Box>
        }
      />

      {/* ── Summary Cards ── */}
      {summaryLoading && !summaryError && (
        <Box sx={{ mb: 3 }}>
          <LoadingSkeleton rows={1} columns={6} />
        </Box>
      )}

      {summaryError && (
        <Box sx={{ mb: 3 }}>
          <PageError
            message={summaryErrorObj?.message ?? t("leave.loadError")}
          />
        </Box>
      )}

      {!summaryLoading && !summaryError && summary && (
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={{ xs: 1.5, sm: 2 }}>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<EventNote fontSize="small" />}
                label={t("specialLeaveReports.totalRequests")}
                value={summary.totalRequests}
                {...kpiAccent(theme.palette.primary.main)}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<CheckCircle fontSize="small" />}
                label={t("specialLeaveReports.approved")}
                value={summary.approved}
                {...kpiAccent(theme.palette.success.main)}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<Pending fontSize="small" />}
                label={t("specialLeaveReports.pending")}
                value={summary.pending}
                {...kpiAccent(theme.palette.warning.main)}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<Cancel fontSize="small" />}
                label={t("specialLeaveReports.rejected")}
                value={summary.rejected}
                {...kpiAccent(theme.palette.error.main)}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<Warning fontSize="small" />}
                label={t("specialLeaveReports.cancelled")}
                value={summary.cancelled}
                {...kpiAccent(theme.palette.text.secondary)}
              />
            </Grid>
          </Grid>

          <Grid
            container
            spacing={{ xs: 1.5, sm: 2 }}
            sx={{ mt: { xs: 0, sm: 0.5 } }}
          >
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<TrendingUp fontSize="small" />}
                label={t("specialLeaveReports.totalDays")}
                value={summary.totalDays}
                {...kpiAccent(theme.palette.primary.main)}
              />
            </Grid>
          </Grid>
        </Box>
      )}

      {/* ── Filters ── */}
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          mb: 3,
        }}
      >
        <FilterBar
          sx={{ alignItems: "center" }}
          label={t("specialLeaveReports.title")}
          actions={
            <>
              {hasActiveFilters && (
                <Button
                  size="small"
                  startIcon={<ClearAll />}
                  onClick={handleResetFilters}
                >
                  {t("specialLeaveReports.clearFilters")}
                </Button>
              )}
            </>
          }
        >
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>{t("leave.employee")}</InputLabel>
            <Select
              value={employeeId}
              label={t("leave.employee")}
              onChange={(e) => setEmployeeId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {employees.map((emp) => (
                <MenuItem key={emp.value} value={emp.value}>
                  {getLocalizedName(emp, language)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>{t("employee.department")}</InputLabel>
            <Select
              value={departmentId}
              label={t("employee.department")}
              onChange={(e) => setDepartmentId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {departments.map((dept) => (
                <MenuItem key={dept.value} value={dept.value}>
                  {getLocalizedName(dept, language)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("leave.filterType")}</InputLabel>
            <Select
              value={leaveType}
              label={t("leave.filterType")}
              onChange={(e) => setLeaveType(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {Object.entries(SPECIAL_LEAVE_TYPE_KEYS).map(
                ([key, labelKey]) => (
                  <MenuItem key={key} value={key}>
                    {t(labelKey)}
                  </MenuItem>
                ),
              )}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("leave.filterStatus")}</InputLabel>
            <Select
              value={status}
              label={t("leave.filterStatus")}
              onChange={(e) => setStatus(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              <MenuItem value={String(SpecialLeaveStatus.Pending)}>
                {t("leave.statusPending")}
              </MenuItem>
              <MenuItem value={String(SpecialLeaveStatus.Approved)}>
                {t("leave.statusApproved")}
              </MenuItem>
              <MenuItem value={String(SpecialLeaveStatus.Rejected)}>
                {t("leave.statusRejected")}
              </MenuItem>
              <MenuItem value={String(SpecialLeaveStatus.Cancelled)}>
                {t("leave.statusCancelled")}
              </MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 100 }}>
            <InputLabel>{t("leave.year")}</InputLabel>
            <Select
              value={year}
              label={t("leave.year")}
              onChange={(e) => setYear(e.target.value as number)}
              sx={{ backgroundColor: "background.default" }}
            >
              {yearOptions.map((y) => (
                <MenuItem key={y} value={y}>
                  {y}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            size="small"
            type="date"
            label={t("leaveReports.fromDate")}
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            sx={{ minWidth: 150 }}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          <TextField
            size="small"
            type="date"
            label={t("leaveReports.toDate")}
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            sx={{ minWidth: 150 }}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </FilterBar>
      </Card>

      {/* ── Report Table ── */}
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        {reportsLoading && <LoadingSkeleton rows={5} columns={8} />}

        {reportsError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={reportsErrorObj?.message ?? t("leave.loadError")}
            />
          </Box>
        )}

        {!reportsLoading && !reportsError && reports.length === 0 && (
          <EmptyState
            title={t("specialLeaveReports.noReports")}
            description={t("specialLeaveReports.noReportsDescription")}
          />
        )}

        {!reportsLoading && !reportsError && reports.length > 0 && (
          <TableRegion labelId={tableTitleId}>
            <Table sx={{ minWidth: { xs: 900, sm: 1100 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("leave.employee")}</TableCell>
                  <TableCell>{t("employee.department")}</TableCell>
                  <TableCell>{t("leave.leaveType")}</TableCell>
                  <TableCell align="right">{t("leave.status")}</TableCell>
                  <TableCell>{t("leave.startDate")}</TableCell>
                  <TableCell>{t("leave.endDate")}</TableCell>
                  <TableCell align="right">{t("leave.totalDays")}</TableCell>
                  <TableCell>{t("leave.reason")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reports.map((report, index) => (
                  <TableRow
                    key={`${report.employeeId}-${report.startDate}-${index}`}
                    hover
                  >
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {report.employeeName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ color: "text.secondary" }}
                      >
                        {report.department}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {SPECIAL_LEAVE_TYPE_KEYS[report.type]
                          ? t(SPECIAL_LEAVE_TYPE_KEYS[report.type])
                          : String(report.type)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <StatusBadge
                        label={
                          SPECIAL_LEAVE_STATUS_KEYS[report.status]
                            ? t(SPECIAL_LEAVE_STATUS_KEYS[report.status])
                            : String(report.status)
                        }
                        variant={getStatusVariant(report.status)}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ color: "text.secondary" }}
                      >
                        {report.startDate}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ color: "text.secondary" }}
                      >
                        {report.endDate}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 500,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {report.totalDays}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          color: "text.secondary",
                          maxWidth: 200,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {report.reason ?? "—"}
                      </Typography>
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
