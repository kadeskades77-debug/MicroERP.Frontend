import { isAxiosError } from "axios";
import Assessment from "@mui/icons-material/Assessment";
import CheckCircle from "@mui/icons-material/CheckCircle";
import DownloadIcon from "@mui/icons-material/Download";
import Groups from "@mui/icons-material/Groups";
import Warning from "@mui/icons-material/Warning";
import {
  Box,
  Button,
  CircularProgress,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";
import { lighten } from "@mui/material/styles";
import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { AccessDenied, EmptyState, PageError, PageHeader, PageShell, PageLoading, SectionCard, StatCard, DetailRow , TableRegion } from "../../../components";
import { PeriodSelector } from "../components/PeriodSelector";
import { ScoreChip } from "../components/ScoreChip";
import { useAttendancePerformanceMonth } from "../hooks/useAttendancePerformance";
import { useAttendancePerformanceHistory } from "../hooks/useAttendancePerformance";
import { useCalculateAttendancePerformance } from "../hooks/useAttendancePerformance";
import { exportEmployeePerformance } from "../utils/exportPerformance";
import { getScoreColor } from "../utils/scoreColor";
import type { AttendancePerformanceDto } from "../types/attendance.types";

const MONTH_KEYS = [
  "jan", "feb", "mar", "apr", "may", "jun",
  "jul", "aug", "sep", "oct", "nov", "dec",
] as const;

export function AttendanceEmployeePerformancePage() {
  const { employeeId: employeeIdParam } = useParams<{ employeeId: string }>();
  const employeeId = Number(employeeIdParam);

  const { t } = useTranslation();
  const { currentUser } = useAuthStore();
  const { showSuccess, showError } = useSnackbar();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const accent = (main: string) => (isDark ? lighten(main, 0.3) : main);
  const [exporting, setExporting] = useState(false);

  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.attendancePerformance.view,
  );

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.attendancePerformance.create,
  );

  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 5 }, (_, i) => currentYear - i);
  }, []);

  // ── Data hooks ──────────────────────────────────────────────
  const {
    data: monthData,
    isLoading: monthLoading,
    isError: monthError,
    error: monthErrorDetail,
  } = useAttendancePerformanceMonth(employeeId, selectedYear, selectedMonth);
  const performance = monthData?.data;

  // The month endpoint answers 404 when the employee has no performance
  // record for the selected period. That is a valid business state, not a
  // load failure, so it is mapped to the empty state instead of PageError.
  const isNoRecord =
    monthError &&
    isAxiosError(monthErrorDetail) &&
    monthErrorDetail.response?.status === 404;

  const { data: historyData } =
    useAttendancePerformanceHistory(employeeId);
  const history = historyData?.data;

  const calculatePerformance = useCalculateAttendancePerformance();

  // ── Export handler ──────────────────────────────────────────
  function handleExport() {
    if (exporting) return;
    setExporting(true);
    try {
      exportEmployeePerformance({
        performance: performance ?? null,
        history: history ?? [],
        year: selectedYear,
        month: selectedMonth,
        t,
      });
      showSuccess(t("attendance.performance.exportSuccess"));
    } catch {
      showError(t("attendance.performance.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  // ── Calculate (create) performance for the selected period ──
  async function handleCalculate() {
    if (!employeeId || employeeId <= 0 || calculatePerformance.isPending) {
      return;
    }

    try {
      await calculatePerformance.mutateAsync({
        employeeId,
        year: selectedYear,
        month: selectedMonth,
      });
      showSuccess(t("attendance.performance.calculateSuccess"));
    } catch (error) {
      showError(
        getApiErrorMessage(
          error,
          t("attendance.performance.calculateFailed"),
        ),
      );
    }
  }

  // ── Permission gate ─────────────────────────────────────────
  if (!canView) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performance.employeePerformance")}
          subtitle={t("attendance.performance.employeePerformanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.performanceTitle"), to: "/attendance/performance" },
            { label: t("attendance.performance.employeePerformance") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  // ── No employee selected ────────────────────────────────────
  if (!employeeId || employeeId <= 0) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performance.employeePerformance")}
          subtitle={t("attendance.performance.employeePerformanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.performanceTitle"), to: "/attendance/performance" },
            { label: t("attendance.performance.employeePerformance") },
          ]}
        />
        <EmptyState
          icon={<Groups sx={{ fontSize: "3rem" }} />}
          title={t("attendance.performance.selectEmployee")}
          description={t("attendance.performance.selectEmployeeDescription")}
        />
      </PageShell>
    );
  }

  // ── Loading state ───────────────────────────────────────────
  if (monthLoading) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performance.employeePerformance")}
          subtitle={t("attendance.performance.employeePerformanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.performanceTitle"), to: "/attendance/performance" },
            { label: t("attendance.performance.employeePerformance") },
          ]}
        />
        <PageLoading message={t("attendance.performance.loadingPerformance")} />
      </PageShell>
    );
  }

  // ── Error state ─────────────────────────────────────────────
  if (monthError && !isNoRecord) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performance.employeePerformance")}
          subtitle={t("attendance.performance.employeePerformanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.performanceTitle"), to: "/attendance/performance" },
            { label: t("attendance.performance.employeePerformance") },
          ]}
        />
        <PageError message={t("attendance.performance.loadError")} />
      </PageShell>
    );
  }

  // ── Empty state ─────────────────────────────────────────────
  if (!performance) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performance.employeePerformance")}
          subtitle={t("attendance.performance.employeePerformanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.performanceTitle"), to: "/attendance/performance" },
            { label: t("attendance.performance.employeePerformance") },
          ]}
          actions={
            <PeriodSelector
              year={selectedYear}
              month={selectedMonth}
              yearOptions={yearOptions}
              onYearChange={setSelectedYear}
              onMonthChange={setSelectedMonth}
            />
          }
        />
        <EmptyState
          icon={<Assessment sx={{ fontSize: "3rem" }} />}
          title={t("attendance.performance.noData")}
          description={t("attendance.performance.noDataDescription")}
          action={
            canCreate ? (
              <Button
                variant="contained"
                onClick={() => {
                  void handleCalculate();
                }}
                disabled={calculatePerformance.isPending}
                startIcon={
                  calculatePerformance.isPending ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : undefined
                }
                sx={{ textTransform: "none" }}
              >
                {t("attendance.performance.calculatePerformance")}
              </Button>
            ) : undefined
          }
        />
      </PageShell>
    );
  }

  const hasHistory = history && history.length > 0;

  return (
    <PageShell width="full" padding="page">
      {/* ═══ Page Header ═══ */}
      <PageHeader
        title={performance.employeeName}
        subtitle={t("attendance.performance.employeePerformanceDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/" },
          { label: t("attendance.performanceTitle"), to: "/attendance/performance" },
          { label: performance.employeeName },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={exporting ? <CircularProgress size={16} /> : <DownloadIcon />}
              onClick={handleExport}
              disabled={exporting || !performance}
              sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}
            >
              {exporting ? t("attendance.performance.exporting") : t("attendance.performance.exportEmployee")}
            </Button>
            <PeriodSelector
              year={selectedYear}
              month={selectedMonth}
              yearOptions={yearOptions}
              onYearChange={setSelectedYear}
              onMonthChange={setSelectedMonth}
            />
          </Box>
        }
      />

      {/* ═══ KPI Row ═══ */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={{ xs: 1.5, sm: 2 }}>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<Assessment fontSize="small" />}
              label={t("attendance.performance.score")}
              value={performance.attendanceScore}
              color={getScoreColor(performance.attendanceScore, isDark)}
              lightColor={isDark ? "rgba(14,165,233,0.15)" : "#E0F2FE"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<CheckCircle fontSize="small" />}
              label={t("attendance.performance.presentDays")}
              value={performance.presentDays}
              color={accent(theme.palette.success.main)}
              lightColor={isDark ? "rgba(22,163,74,0.15)" : "#DCFCE7"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<Warning fontSize="small" />}
              label={t("attendance.performance.absentDays")}
              value={performance.absentDays}
              color={accent(theme.palette.error.main)}
              lightColor={isDark ? "rgba(220,38,38,0.15)" : "#FEE2E2"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<Warning fontSize="small" />}
              label={t("attendance.performance.totalPenaltyPoints")}
              value={performance.totalPenaltyPoints.toFixed(1)}
              color={accent(theme.palette.error.main)}
              lightColor={isDark ? "rgba(220,38,38,0.15)" : "#FEE2E2"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<Warning fontSize="small" />}
              label={t("attendance.performance.totalLateMinutes")}
              value={performance.totalLateMinutes}
              color={theme.palette.warning.main}
              lightColor={isDark ? "rgba(245,158,11,0.15)" : "#FEF3C7"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<Warning fontSize="small" />}
              label={t("attendance.performance.totalLostTimeMinutes")}
              value={performance.totalLostTimeMinutes}
              color={theme.palette.warning.main}
              lightColor={isDark ? "rgba(245,158,11,0.15)" : "#FEF3C7"}
            />
          </Grid>
        </Grid>
      </Box>

      {/* ═══ Performance Details ═══ */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={t("attendance.performance.attendanceSummary")}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.presentDays")}
                  value={performance.presentDays}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.absentDays")}
                  value={
                    <Typography
                      variant="body2"
                      color={performance.absentDays > 0 ? "error.main" : undefined}
                      sx={{ fontWeight: performance.absentDays > 0 ? 600 : 400 }}
                    >
                      {performance.absentDays}
                    </Typography>
                  }
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.partialAttendance")}
                  value={performance.partialAttendanceDays}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.missingCheckIn")}
                  value={performance.missingCheckInCount}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.missingCheckOut")}
                  value={performance.missingCheckOutCount}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.earlyLeaveDays")}
                  value={performance.earlyLeaveDays}
                />
              </Grid>
            </Grid>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={t("attendance.performance.leaveSummary")}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.annualLeave")}
                  value={performance.annualLeaveDays}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.sickLeave")}
                  value={performance.sickLeaveDays}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.unpaidLeave")}
                  value={performance.unpaidLeaveDays}
                />
              </Grid>
            </Grid>
          </SectionCard>
        </Grid>
      </Grid>

      {/* ═══ Time & Penalty Details ═══ */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={t("attendance.performance.timeDetails")}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.totalLateMinutes")}
                  value={
                    <Typography
                      variant="body2"
                      color={performance.totalLateMinutes > 0 ? "warning.main" : undefined}
                      sx={{ fontWeight: performance.totalLateMinutes > 0 ? 600 : 400 }}
                    >
                      {performance.totalLateMinutes}
                    </Typography>
                  }
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.totalLostTimeMinutes")}
                  value={
                    <Typography
                      variant="body2"
                      color={performance.totalLostTimeMinutes > 0 ? "warning.main" : undefined}
                      sx={{ fontWeight: performance.totalLostTimeMinutes > 0 ? 600 : 400 }}
                    >
                      {performance.totalLostTimeMinutes}
                    </Typography>
                  }
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.totalEarlyLeaveMinutes")}
                  value={performance.totalEarlyLeaveMinutes}
                />
              </Grid>
            </Grid>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={t("attendance.performance.penaltySummary")}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <DetailRow
                  label={t("attendance.performance.totalPenaltyPoints")}
                  value={
                    <Typography
                      variant="body2"
                      color={performance.totalPenaltyPoints > 0 ? "error.main" : undefined}
                      sx={{ fontWeight: performance.totalPenaltyPoints > 0 ? 600 : 400 }}
                    >
                      {performance.totalPenaltyPoints.toFixed(1)}
                    </Typography>
                  }
                />
              </Grid>
              {performance.notes && (
                <Grid size={{ xs: 12 }}>
                  <DetailRow
                    label={t("attendance.performance.notes")}
                    value={performance.notes}
                  />
                </Grid>
              )}
            </Grid>
          </SectionCard>
        </Grid>
      </Grid>

      {/* ═══ Performance History ═══ */}
      {hasHistory && (
        <Box sx={{ mb: 3 }}>
          <SectionCard title={t("attendance.performance.performanceHistory")} noPadding>
            <TableRegion label={t("attendance.performanceTitle")}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t("attendance.performance.period")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.score")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.presentDays")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.absentDays")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.totalLateMinutes")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.totalLostTimeMinutes")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.totalPenaltyPoints")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {history.map((item: AttendancePerformanceDto) => (
                    <TableRow key={`${item.year}-${item.month}`}>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {t(`attendance.months.${MONTH_KEYS[item.month - 1]}`)} {item.year}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <ScoreChip score={item.attendanceScore} isDark={isDark} />
                      </TableCell>
                      <TableCell align="right">{item.presentDays}</TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={item.absentDays > 0 ? "error.main" : undefined}
                          sx={{ fontWeight: item.absentDays > 0 ? 600 : 400 }}
                        >
                          {item.absentDays}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={item.totalLateMinutes > 0 ? "warning.main" : undefined}
                          sx={{ fontWeight: item.totalLateMinutes > 0 ? 600 : 400 }}
                        >
                          {item.totalLateMinutes}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={item.totalLostTimeMinutes > 0 ? "warning.main" : undefined}
                          sx={{ fontWeight: item.totalLostTimeMinutes > 0 ? 600 : 400 }}
                        >
                          {item.totalLostTimeMinutes}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={item.totalPenaltyPoints > 0 ? "error.main" : undefined}
                          sx={{ fontWeight: item.totalPenaltyPoints > 0 ? 600 : 400 }}
                        >
                          {item.totalPenaltyPoints.toFixed(1)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>
          </SectionCard>
        </Box>
      )}
    </PageShell>
  );
}
