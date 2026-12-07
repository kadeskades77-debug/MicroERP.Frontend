import Assessment from "@mui/icons-material/Assessment";
import BarChartIcon from "@mui/icons-material/BarChart";
import DownloadIcon from "@mui/icons-material/Download";
import Groups from "@mui/icons-material/Groups";
import TrendingDown from "@mui/icons-material/TrendingDown";
import TrendingUp from "@mui/icons-material/TrendingUp";
import Warning from "@mui/icons-material/Warning";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha, lighten } from "@mui/material/styles";
import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";
import { AccessDenied, EmptyState, PageError, PageHeader, PageLoading, PageShell, SectionCard, StatCard, DetailRow , TableRegion } from "../../../components";
import { PeriodSelector } from "../components/PeriodSelector";
import { ScoreChip } from "../components/ScoreChip";
import { useAttendancePerformanceDepartmentsSummary } from "../hooks/useAttendancePerformance";
import { exportDepartmentPerformance } from "../utils/exportPerformance";
import { getScoreColor } from "../utils/scoreColor";


function getScoreLabel(score: number, t: (key: string) => string): string {
  if (score >= 90) return t("attendance.performance.excellentCount");
  if (score >= 75) return t("attendance.performance.goodCount");
  if (score >= 60) return t("attendance.performance.averageCount");
  return t("attendance.performance.weakCount");
}

function ScoreProgressBar({ score, isDark }: { score: number; isDark: boolean }) {
  return (
    <Box sx={{ width: "100%", me: 1 }}>
      <LinearProgress
        variant="determinate"
        value={score}
        sx={{
          height: 6,
          borderRadius: 3,
          bgcolor: isDark ? "rgba(255,255,255,0.08)" : "grey.200",
          "& .MuiLinearProgress-bar": {
            bgcolor: getScoreColor(score, isDark),
            borderRadius: 3,
          },
        }}
      />
    </Box>
  );
}

export function AttendanceDepartmentPerformancePage() {
  const { departmentId: departmentIdParam } = useParams<{
    departmentId: string;
  }>();
  const departmentId = Number(departmentIdParam);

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

  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 5 }, (_, i) => currentYear - i);
  }, []);

  // ── Data hooks ──────────────────────────────────────────────
  const { data: deptSummaryData, isLoading, isError } =
    useAttendancePerformanceDepartmentsSummary(selectedYear, selectedMonth);
  const departments = deptSummaryData?.data;

  const selectedDepartment = departments?.find(
    (d) => d.departmentId === departmentId,
  );

  // ── Export handler ──────────────────────────────────────────
  function handleExport() {
    if (exporting) return;
    setExporting(true);
    try {
      exportDepartmentPerformance({
        selectedDepartment: selectedDepartment ?? null,
        allDepartments: departments ?? [],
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

  // ── Permission gate ─────────────────────────────────────────
  if (!canView) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performance.departmentPerformanceDetail")}
          subtitle={t("attendance.performance.departmentPerformanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.performanceTitle"), to: "/attendance/performance" },
            { label: t("attendance.performance.departmentPerformanceDetail") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  // ── No department selected ──────────────────────────────────
  if (!departmentId || departmentId <= 0) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performance.departmentPerformanceDetail")}
          subtitle={t("attendance.performance.departmentPerformanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.performanceTitle"), to: "/attendance/performance" },
            { label: t("attendance.performance.departmentPerformanceDetail") },
          ]}
        />
        <EmptyState
          icon={<Groups sx={{ fontSize: "3rem" }} />}
          title={t("attendance.performance.selectDepartment")}
          description={t("attendance.performance.selectDepartmentDescription")}
        />
      </PageShell>
    );
  }

  // ── Loading state ───────────────────────────────────────────
  if (isLoading) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performance.departmentPerformanceDetail")}
          subtitle={t("attendance.performance.departmentPerformanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.performanceTitle"), to: "/attendance/performance" },
            { label: t("attendance.performance.departmentPerformanceDetail") },
          ]}
        />
        <PageLoading message={t("attendance.performance.loadingPerformance")} />
      </PageShell>
    );
  }

  // ── Error state ─────────────────────────────────────────────
  if (isError) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performance.departmentPerformanceDetail")}
          subtitle={t("attendance.performance.departmentPerformanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.performanceTitle"), to: "/attendance/performance" },
            { label: t("attendance.performance.departmentPerformanceDetail") },
          ]}
        />
        <PageError message={t("attendance.performance.loadError")} />
      </PageShell>
    );
  }

  // ── Empty state ─────────────────────────────────────────────
  if (!selectedDepartment) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performance.departmentPerformanceDetail")}
          subtitle={t("attendance.performance.departmentPerformanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.performanceTitle"), to: "/attendance/performance" },
            { label: t("attendance.performance.departmentPerformanceDetail") },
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
          icon={<BarChartIcon sx={{ fontSize: "3rem" }} />}
          title={t("attendance.performance.noData")}
          description={t("attendance.performance.noDataDescription")}
        />
      </PageShell>
    );
  }

  const dept = selectedDepartment;

  return (
    <PageShell width="full" padding="page">
      {/* ═══ Page Header ═══ */}
      <PageHeader
        title={dept.departmentName}
        subtitle={t("attendance.performance.departmentPerformanceDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/" },
          { label: t("attendance.performanceTitle"), to: "/attendance/performance" },
          { label: dept.departmentName },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={exporting ? <CircularProgress size={16} /> : <DownloadIcon />}
              onClick={handleExport}
              disabled={exporting || !selectedDepartment}
              sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}
            >
              {exporting ? t("attendance.performance.exporting") : t("attendance.performance.exportDepartment")}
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
              label={t("attendance.performance.averageScore")}
              value={dept.averageScore}
              color={getScoreColor(dept.averageScore, isDark)}
              lightColor={isDark ? "rgba(14,165,233,0.15)" : "#E0F2FE"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<Groups fontSize="small" />}
              label={t("attendance.performance.employeesCount")}
              value={dept.employeesCount}
              color={accent(theme.palette.info.main)}
              lightColor={isDark ? "rgba(14,165,233,0.15)" : "#E0F2FE"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<TrendingUp fontSize="small" />}
              label={t("attendance.performance.totalPresentDays")}
              value={dept.totalPresentDays}
              color={accent(theme.palette.success.main)}
              lightColor={isDark ? "rgba(22,163,74,0.15)" : "#DCFCE7"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<TrendingDown fontSize="small" />}
              label={t("attendance.performance.totalAbsentDays")}
              value={dept.totalAbsentDays}
              color={accent(theme.palette.error.main)}
              lightColor={isDark ? "rgba(220,38,38,0.15)" : "#FEE2E2"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<Warning fontSize="small" />}
              label={t("attendance.performance.totalPenaltyPoints")}
              value={dept.totalPenaltyPoints.toFixed(1)}
              color={accent(theme.palette.error.main)}
              lightColor={isDark ? "rgba(220,38,38,0.15)" : "#FEE2E2"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<Warning fontSize="small" />}
              label={t("attendance.performance.totalLateMinutes")}
              value={dept.totalLateMinutes}
              color={theme.palette.warning.main}
              lightColor={isDark ? "rgba(245,158,11,0.15)" : "#FEF3C7"}
            />
          </Grid>
        </Grid>
      </Box>

      {/* ═══ Score Overview ═══ */}
      <Box sx={{ mb: 3 }}>
        <SectionCard title={t("attendance.performance.departmentScoreOverview")}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
            <ScoreProgressBar score={dept.averageScore} isDark={isDark} />
            <Box sx={{ minWidth: 120, display: "flex", alignItems: "center", gap: 1 }}>
              <ScoreChip score={dept.averageScore} isDark={isDark} />
              <Chip
                label={getScoreLabel(dept.averageScore, t)}
                size="small"
                sx={{
                  fontWeight: 600,
                  bgcolor: alpha(
                    getScoreColor(dept.averageScore, isDark),
                    isDark ? 0.13 : 0.08,
                  ),
                  color: getScoreColor(dept.averageScore, isDark),
                }}
              />
            </Box>
          </Box>
        </SectionCard>
      </Box>

      {/* ═══ Detailed Breakdown ═══ */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={t("attendance.performance.attendanceSummary")}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.totalPresentDays")}
                  value={dept.totalPresentDays}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.totalAbsentDays")}
                  value={
                    <Typography
                      variant="body2"
                      color={dept.totalAbsentDays > 0 ? "error.main" : undefined}
                      sx={{ fontWeight: dept.totalAbsentDays > 0 ? 600 : 400 }}
                    >
                      {dept.totalAbsentDays}
                    </Typography>
                  }
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.totalPartialDays")}
                  value={dept.totalPartialAttendanceDays}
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
                  value={dept.totalAnnualLeaveDays}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.sickLeave")}
                  value={dept.totalSickLeaveDays}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.unpaidLeave")}
                  value={dept.totalUnpaidLeaveDays}
                />
              </Grid>
            </Grid>
          </SectionCard>
        </Grid>
      </Grid>

      {/* ═══ Time & Penalty Details ═══ */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={t("attendance.performance.timeDetails")}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.totalLateMinutes")}
                  value={
                    <Typography
                      variant="body2"
                      color={dept.totalLateMinutes > 0 ? "warning.main" : undefined}
                      sx={{ fontWeight: dept.totalLateMinutes > 0 ? 600 : 400 }}
                    >
                      {dept.totalLateMinutes}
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
                      color={dept.totalLostTimeMinutes > 0 ? "warning.main" : undefined}
                      sx={{ fontWeight: dept.totalLostTimeMinutes > 0 ? 600 : 400 }}
                    >
                      {dept.totalLostTimeMinutes}
                    </Typography>
                  }
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.totalEarlyLeaveMinutes")}
                  value={dept.totalEarlyLeaveMinutes}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performance.totalPenaltyPoints")}
                  value={
                    <Typography
                      variant="body2"
                      color={dept.totalPenaltyPoints > 0 ? "error.main" : undefined}
                      sx={{ fontWeight: dept.totalPenaltyPoints > 0 ? 600 : 400 }}
                    >
                      {dept.totalPenaltyPoints.toFixed(1)}
                    </Typography>
                  }
                />
              </Grid>
            </Grid>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={t("attendance.performance.departmentComparisons")}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t("attendance.performance.departmentComparisonsDescription")}
            </Typography>
            <TableRegion label={t("attendance.reports.departmentReport")}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t("attendance.performance.department")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.employeesCount")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.score")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {departments
                    ?.slice()
                    .sort((a, b) => b.averageScore - a.averageScore)
                    .map((d) => (
                      <TableRow key={d.departmentId}>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: d.departmentId === departmentId ? 600 : 400 }}>
                            {d.departmentName}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">{d.employeesCount}</TableCell>
                        <TableCell align="right">
                          <ScoreChip score={d.averageScore} isDark={isDark} />
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableRegion>
          </SectionCard>
        </Grid>
      </Grid>
    </PageShell>
  );
}
