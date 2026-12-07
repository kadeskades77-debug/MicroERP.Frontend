import { useId, useMemo, useState } from "react";

import Assessment from "@mui/icons-material/Assessment";
import FileDownload from "@mui/icons-material/FileDownload";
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
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  Tabs,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  AccessDenied,
  EmptyState,
  FilterBar,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  TableRegion,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import {
  useAttendanceReportPaged,
  useLateReportPaged,
  useAbsentReportPaged,
} from "../hooks/useAttendanceReports";
import type {
  AttendanceReportFilterDto,
  LateAttendanceFilterDto,
  AbsentAttendanceFilterDto,
} from "../types/attendance.types";
import {
  getAttendanceStatusLabel,
  getAttendanceStatusVariant,
  STATUS_LABEL_KEYS,
} from "../utils/attendanceStatus";
import {
  handleExportAttendanceReport,
  handleExportLateReport,
  handleExportAbsentReport,
} from "../utils/exportReports";

type ReportTab = "general" | "late" | "absent";

function formatMinutes(minutes: number): string {
  if (minutes === 0) return "0m";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

const SORT_OPTIONS: Record<ReportTab, { value: string; labelKey: string }[]> = {
  general: [
    { value: "date", labelKey: "attendance.date" },
    { value: "employeeName", labelKey: "attendance.employee" },
    { value: "lateMinutes", labelKey: "attendance.lateMinutes" },
    { value: "status", labelKey: "attendance.status" },
  ],
  late: [
    { value: "totalminutes", labelKey: "attendance.reports.totalLateMinutes" },
    { value: "averagelateminutes", labelKey: "attendance.reports.avgLateMinutes" },
    { value: "latedays", labelKey: "attendance.reports.lateDays" },
    { value: "employeename", labelKey: "attendance.employee" },
  ],
  absent: [
    { value: "absentdays", labelKey: "attendance.reports.absentDays" },
    { value: "penaltypoints", labelKey: "attendance.reports.penaltyPoints" },
    { value: "employeename", labelKey: "attendance.employee" },
  ],
};

function sortSupported(tab: ReportTab, value: string): boolean {
  return SORT_OPTIONS[tab].some((option) => option.value === value);
}

function defaultSortFor(tab: ReportTab): string {
  return SORT_OPTIONS[tab][0].value;
}

export function AttendanceReportsPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const tableTitleId = useId();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.attendance.view,
  );

  const [activeTab, setActiveTab] = useState<ReportTab>("general");

  const [employeeId, setEmployeeId] = useState<string>("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const [appliedEmployeeId, setAppliedEmployeeId] = useState<number | undefined>(undefined);
  const [appliedStatus, setAppliedStatus] = useState<number | undefined>(undefined);
  const [appliedDateFrom, setAppliedDateFrom] = useState<string | undefined>(undefined);
  const [appliedDateTo, setAppliedDateTo] = useState<string | undefined>(undefined);
  const [appliedSortBy, setAppliedSortBy] = useState("date");
  const [appliedSortDirection, setAppliedSortDirection] = useState<"asc" | "desc">("desc");

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);

  const [exporting, setExporting] = useState(false);

  const { data: employeeLookupData } = useEmployeeLookup();
  const employees = employeeLookupData?.data ?? [];

  const generalFilter: AttendanceReportFilterDto = useMemo(
    () => ({
      employeeId: appliedEmployeeId,
      status: appliedStatus,
      dateFrom: appliedDateFrom,
      dateTo: appliedDateTo,
    }),
    [appliedEmployeeId, appliedStatus, appliedDateFrom, appliedDateTo],
  );

  const lateFilter: LateAttendanceFilterDto = useMemo(
    () => ({
      employeeId: appliedEmployeeId,
      dateFrom: appliedDateFrom,
      dateTo: appliedDateTo,
    }),
    [appliedEmployeeId, appliedDateFrom, appliedDateTo],
  );

  const absentFilter: AbsentAttendanceFilterDto = useMemo(
    () => ({
      employeeId: appliedEmployeeId,
      dateFrom: appliedDateFrom,
      dateTo: appliedDateTo,
    }),
    [appliedEmployeeId, appliedDateFrom, appliedDateTo],
  );

  const generalSortBy =
    appliedSortBy === "employeeName" && appliedSortDirection === "desc"
      ? "namedesc"
      : appliedSortBy;

  const { data: generalData, isLoading: generalLoading, isError: generalError, error: generalErrorObj } =
    useAttendanceReportPaged(generalFilter, page + 1, pageSize, generalSortBy, appliedSortDirection === "desc");

  const { data: lateData, isLoading: lateLoading, isError: lateError, error: lateErrorObj } =
    useLateReportPaged(lateFilter, page + 1, pageSize, appliedSortBy, appliedSortDirection === "desc");

  const { data: absentData, isLoading: absentLoading, isError: absentError, error: absentErrorObj } =
    useAbsentReportPaged(absentFilter, page + 1, pageSize, appliedSortBy, appliedSortDirection === "desc");

  const isLoading = activeTab === "general" ? generalLoading : activeTab === "late" ? lateLoading : absentLoading;
  const isError = activeTab === "general" ? generalError : activeTab === "late" ? lateError : absentError;
  const errorObj = activeTab === "general" ? generalErrorObj : activeTab === "late" ? lateErrorObj : absentErrorObj;

  const generalItems = generalData?.data?.items ?? [];
  const generalTotalCount = generalData?.data?.totalCount ?? 0;
  const lateItems = lateData?.data?.items ?? [];
  const lateTotalCount = lateData?.data?.totalCount ?? 0;
  const absentItems = absentData?.data?.items ?? [];
  const absentTotalCount = absentData?.data?.totalCount ?? 0;

  const items = activeTab === "general" ? generalItems : activeTab === "late" ? lateItems : absentItems;
  const totalCount = activeTab === "general" ? generalTotalCount : activeTab === "late" ? lateTotalCount : absentTotalCount;

  async function handleExport() {
    if (exporting) return;
    setExporting(true);
    try {
      if (activeTab === "general") {
        await handleExportAttendanceReport(generalFilter);
      } else if (activeTab === "late") {
        await handleExportLateReport(lateFilter);
      } else {
        await handleExportAbsentReport(absentFilter);
      }
      showSuccess(t("attendance.performance.exportSuccess"));
    } catch {
      showError(t("attendance.performance.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  function handleApplyFilters() {
    setAppliedEmployeeId(employeeId ? Number(employeeId) : undefined);
    setAppliedStatus(statusFilter ? Number(statusFilter) : undefined);
    setAppliedDateFrom(dateFrom || undefined);
    setAppliedDateTo(dateTo || undefined);
    setAppliedSortBy(sortBy);
    setAppliedSortDirection(sortDirection);
    setPage(0);
  }

  function handleResetFilters() {
    const resetSort = defaultSortFor(activeTab);
    setEmployeeId("");
    setDepartmentId("");
    setStatusFilter("");
    setDateFrom("");
    setDateTo("");
    setSortBy(resetSort);
    setSortDirection("desc");
    setAppliedEmployeeId(undefined);
    setAppliedStatus(undefined);
    setAppliedDateFrom(undefined);
    setAppliedDateTo(undefined);
    setAppliedSortBy(resetSort);
    setAppliedSortDirection("desc");
    setPage(0);
  }

  function handleTabChange(_event: React.SyntheticEvent, newValue: ReportTab) {
    setActiveTab(newValue);
    setPage(0);
    if (
      !sortSupported(newValue, sortBy) ||
      !sortSupported(newValue, appliedSortBy)
    ) {
      const fallback = defaultSortFor(newValue);
      setSortBy(fallback);
      setAppliedSortBy(fallback);
    }
  }

  const hasActiveFilters =
    employeeId || departmentId || statusFilter || dateFrom || dateTo;

  if (!canView) {
    return (
      <PageShell>
        <PageHeader
          titleId={tableTitleId}
          title={t("attendance.reports.attendanceReport")}
          subtitle={t("attendance.reports.attendanceReportDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("attendance.reports.title"), to: "/attendance/reports" },
            { label: t("attendance.reports.attendanceReport") },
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
        title={t("attendance.reports.attendanceReport")}
        subtitle={t("attendance.reports.attendanceReportDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("attendance.reports.title"), to: "/attendance/reports" },
          { label: t("attendance.reports.attendanceReport") },
        ]}
        actions={
          <Button
            variant="outlined"
            size="small"
            aria-busy={exporting}
            startIcon={exporting ? <CircularProgress size={16} /> : <FileDownload />}
            onClick={handleExport}
            disabled={exporting || items.length === 0}
          >
            {t("attendance.performance.exportReport")}
          </Button>
        }
      />

      {/* ── Tabs ── */}
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          mb: 2,
        }}
      >
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            px: 2,
            minHeight: 44,
          }}
        >
          <Tab label={t("attendance.reports.general")} value="general" />
          <Tab label={t("attendance.reports.late")} value="late" />
          <Tab label={t("attendance.reports.absent")} value="absent" />
        </Tabs>
      </Card>

      {/* ── Filters ── */}
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          mb: 2,
        }}
      >
        <FilterBar
          sx={{ alignItems: "center" }}
          label={t("attendance.reports.attendanceReport")}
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

          {activeTab === "general" && (
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>{t("attendance.status")}</InputLabel>
              <Select
                value={statusFilter}
                label={t("attendance.status")}
                onChange={(e) => setStatusFilter(e.target.value)}
                sx={{ backgroundColor: "background.default" }}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                {Object.entries(STATUS_LABEL_KEYS).map(([key, labelKey]) => (
                  <MenuItem key={key} value={key}>
                    {t(labelKey)}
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

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>{t("attendance.reports.sortBy")}</InputLabel>
            <Select
              value={sortBy}
              label={t("attendance.reports.sortBy")}
              onChange={(e) => setSortBy(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              {SORT_OPTIONS[activeTab].map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 110 }}>
            <InputLabel>{t("attendance.reports.sortDirection")}</InputLabel>
            <Select
              value={sortDirection}
              label={t("attendance.reports.sortDirection")}
              onChange={(e) => setSortDirection(e.target.value as "asc" | "desc")}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="desc">{t("attendance.reports.descending")}</MenuItem>
              <MenuItem value="asc">{t("attendance.reports.ascending")}</MenuItem>
            </Select>
          </FormControl>
        </FilterBar>

        {hasActiveFilters && (
          <Box sx={{ px: 2.5, py: 1, display: "flex", gap: 1, flexWrap: "wrap" }}>
            {appliedEmployeeId && (
              <Chip
                size="small"
                label={`${t("attendance.employee")}: #${appliedEmployeeId}`}
                onDelete={() => { setEmployeeId(""); setAppliedEmployeeId(undefined); }}
              />
            )}
            {appliedDateFrom && (
              <Chip
                size="small"
                label={`${t("attendance.dateFrom")}: ${appliedDateFrom}`}
                onDelete={() => { setDateFrom(""); setAppliedDateFrom(undefined); }}
              />
            )}
            {appliedDateTo && (
              <Chip
                size="small"
                label={`${t("attendance.dateTo")}: ${appliedDateTo}`}
                onDelete={() => { setDateTo(""); setAppliedDateTo(undefined); }}
              />
            )}
          </Box>
        )}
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
        {isLoading && <LoadingSkeleton rows={5} columns={activeTab === "late" ? 5 : activeTab === "absent" ? 5 : 10} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={errorObj?.message ?? t("attendance.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && items.length === 0 && (
          <EmptyState
            icon={<Assessment sx={{ fontSize: "3rem" }} />}
            title={t("attendance.reports.noData")}
            description={t("attendance.reports.noDataDescription")}
          />
        )}

        {!isLoading && !isError && items.length > 0 && (
          <>
            <TableRegion labelId={tableTitleId}>
              <Table size={isMobile ? "small" : "medium"} sx={{ minWidth: { xs: 700, sm: 1000 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("attendance.employee")}</TableCell>
                    {activeTab !== "absent" && (
                      <TableCell>{t("attendance.department")}</TableCell>
                    )}
                    {activeTab === "general" && (
                      <TableCell>{t("attendance.reports.workSchedule")}</TableCell>
                    )}
                    {activeTab === "late" && (
                      <>
                        <TableCell align="right">{t("attendance.reports.lateDays")}</TableCell>
                        <TableCell align="right">{t("attendance.reports.totalLateMinutes")}</TableCell>
                        <TableCell align="right">{t("attendance.reports.avgLateMinutes")}</TableCell>
                      </>
                    )}
                    {activeTab === "absent" && (
                      <>
                        <TableCell align="right">{t("attendance.reports.absentDays")}</TableCell>
                        <TableCell align="right">{t("attendance.reports.totalDays")}</TableCell>
                        <TableCell align="right">{t("attendance.reports.absencePercentage")}</TableCell>
                        <TableCell align="right">{t("attendance.reports.penaltyPoints")}</TableCell>
                      </>
                    )}
                    {activeTab === "general" && (
                      <>
                        <TableCell>{t("attendance.date")}</TableCell>
                        <TableCell>{t("attendance.status")}</TableCell>
                        <TableCell align="right">{t("attendance.reports.expectedMinutes")}</TableCell>
                        <TableCell align="right">{t("attendance.reports.workedMinutes")}</TableCell>
                        <TableCell align="right">{t("attendance.lateMinutes")}</TableCell>
                        <TableCell align="right">{t("attendance.earlyLeaveMinutes")}</TableCell>
                        <TableCell align="right">{t("attendance.lostTimeMinutes")}</TableCell>
                      </>
                    )}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {activeTab === "general" && generalItems.map((item) => (
                    <TableRow key={`${item.employeeId}-${item.date}`} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {item.employeeName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {item.departmentName ?? "—"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {item.workScheduleName ?? "—"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {item.date}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getAttendanceStatusLabel(item.status, t)}
                          size="small"
                          color={
                            getAttendanceStatusVariant(item.status) === "active"
                              ? "success"
                              : getAttendanceStatusVariant(item.status) === "danger"
                                ? "error"
                                : getAttendanceStatusVariant(item.status) === "warning"
                                  ? "warning"
                                  : getAttendanceStatusVariant(item.status) === "info"
                                    ? "info"
                                    : "default"
                          }
                          variant="outlined"
                          sx={{ fontWeight: 500, fontSize: "0.6875rem", height: 22 }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                          {item.expectedMinutes}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                          {item.workedMinutes}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{
                            fontVariantNumeric: "tabular-nums",
                            color: item.lateMinutes > 0 ? "warning.main" : undefined,
                            fontWeight: item.lateMinutes > 0 ? 600 : 400,
                          }}
                        >
                          {formatMinutes(item.lateMinutes)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                          {formatMinutes(item.earlyLeaveMinutes)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{
                            fontVariantNumeric: "tabular-nums",
                            color: item.lostTimeMinutes > 0 ? "warning.main" : undefined,
                            fontWeight: item.lostTimeMinutes > 0 ? 600 : 400,
                          }}
                        >
                          {formatMinutes(item.lostTimeMinutes)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                  {activeTab === "late" && lateItems.map((item) => (
                    <TableRow key={item.employeeId} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {item.employeeName}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                          {item.lateDays}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums", color: "warning.main" }}
                        >
                          {formatMinutes(item.totalLateMinutes)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                          {formatMinutes(item.averageLateMinutes)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                  {activeTab === "absent" && absentItems.map((item) => (
                    <TableRow key={item.employeeId} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {item.employeeName}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                          {item.absentDays}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                          {item.totalDays}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                          {item.absencePercentage.toFixed(1)}%
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                          {item.penaltyPoints}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>
            <TablePagination
              component="div"
              count={totalCount}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={pageSize}
              onRowsPerPageChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 20, 50, 100]}
              sx={{ borderTop: 1, borderColor: "divider" }}
            />
          </>
        )}
      </Card>
    </PageShell>
  );
}
