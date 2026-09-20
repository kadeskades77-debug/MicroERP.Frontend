import Assessment from "@mui/icons-material/Assessment";
import CheckCircle from "@mui/icons-material/CheckCircle";
import DownloadIcon from "@mui/icons-material/Download";
import EmojiEvents from "@mui/icons-material/EmojiEvents";
import Groups from "@mui/icons-material/Groups";
import Warning from "@mui/icons-material/Warning";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  Grid,
  Link as MuiLink,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";
import { useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";
import {
  EmptyState,
  PageError,
  PageHeader,
  PageLoading,
  SectionCard,
} from "../../../components";
import { useAttendancePerformanceDashboard } from "../hooks/useAttendancePerformance";
import { useAttendancePerformanceStatistics } from "../hooks/useAttendancePerformance";
import { useAttendancePerformanceEmployeesSummary } from "../hooks/useAttendancePerformance";
import { useAttendancePerformanceDepartmentsSummary } from "../hooks/useAttendancePerformance";
import { useTopPerformanceEmployees } from "../hooks/useTopPerformanceEmployees";
import { useLowPerformanceEmployees } from "../hooks/useLowPerformanceEmployees";
import { exportPerformanceReport } from "../utils/exportPerformance";
import type { AttendancePerformanceSummaryDto } from "../types/attendance.types";

const MONTHS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
];

const MONTH_NAMES_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const MONTH_NAMES_AR = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

function getMonthName(month: number, lang: string): string {
  if (lang === "ar") return MONTH_NAMES_AR[month - 1] ?? "";
  return MONTH_NAMES_EN[month - 1] ?? "";
}

function getScoreColor(score: number, isDark: boolean): string {
  if (score >= 90) return isDark ? "#4ade80" : "#16A34A";
  if (score >= 75) return isDark ? "#38bdf8" : "#0EA5E9";
  if (score >= 60) return isDark ? "#fbbf24" : "#F59E0B";
  return isDark ? "#f87171" : "#DC2626";
}

const CHART_COLORS = ["#16A34A", "#0EA5E9", "#F59E0B", "#DC2626"];

interface KpiCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
  lightColor: string;
}

function KpiCard({ icon, label, value, color, lightColor }: KpiCardProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Card
      elevation={0}
      sx={{
        border: 1,
        borderColor: "divider",
        borderRadius: 3,
        height: "100%",
        transition: "all 0.2s ease",
        "&:hover": {
          borderColor: color,
          transform: "translateY(-2px)",
          boxShadow: isDark
            ? "0 4px 12px -2px rgba(0,0,0,0.4)"
            : "0 4px 12px -2px rgba(0,0,0,0.08)",
        },
      }}
    >
      <CardContent
        sx={{
          p: { xs: 1.5, sm: 2 },
          "&:last-child": { pb: { xs: 1.5, sm: 2 } },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
          <Box
            sx={{
              width: { xs: 36, sm: 40 },
              height: { xs: 36, sm: 40 },
              borderRadius: 1.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: lightColor,
              color,
              flexShrink: 0,
            }}
          >
            {icon}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                lineHeight: 1.2,
                fontSize: { xs: "1.25rem", sm: "1.375rem", md: "1.5rem" },
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {value}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                fontSize: { xs: "0.6875rem", sm: "0.75rem" },
                fontWeight: 500,
                lineHeight: 1.4,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {label}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export function AttendancePerformancePage() {
  const { t, language } = useTranslation();
  const { currentUser } = useAuthStore();
  const { showSuccess, showError } = useSnackbar();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [exporting, setExporting] = useState(false);

  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.attendance.view,
  );

  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 5 }, (_, i) => currentYear - i);
  }, []);

  // ── Data hooks ──────────────────────────────────────────────
  const { data: dashData, isLoading: dashLoading, isError: dashError } =
    useAttendancePerformanceDashboard(selectedYear, selectedMonth);
  const dash = dashData?.data;

  const { data: statsData, isLoading: statsLoading, isError: statsError } =
    useAttendancePerformanceStatistics(selectedYear, selectedMonth);
  const stats = statsData?.data;

  const { data: empSummaryData } =
    useAttendancePerformanceEmployeesSummary(selectedYear, selectedMonth);
  const empSummary = empSummaryData?.data;

  const { data: deptSummaryData } =
    useAttendancePerformanceDepartmentsSummary(selectedYear, selectedMonth);
  const deptSummary = deptSummaryData?.data;

  const { data: topData, isLoading: topLoading } =
    useTopPerformanceEmployees(selectedYear, selectedMonth, 5);
  const topEmployees = topData?.data;

  const { data: lowData, isLoading: lowLoading } =
    useLowPerformanceEmployees(selectedYear, selectedMonth, 5);
  const lowEmployees = lowData?.data;

  // ── Export handler ──────────────────────────────────────────
  function handleExport() {
    if (exporting) return;
    setExporting(true);
    try {
      exportPerformanceReport({
        empSummary: empSummary ?? [],
        deptSummary: deptSummary ?? [],
        topEmployees: topEmployees ?? [],
        lowEmployees: lowEmployees ?? [],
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
      <Box sx={{ py: 4, px: 1 }}>
        <PageHeader
          title={t("attendance.performanceTitle")}
          subtitle={t("attendance.performanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.listTitle"), to: "/attendance" },
            { label: t("attendance.performanceTitle") },
          ]}
        />
        <PageError message={t("attendance.performance.noPermission")} />
      </Box>
    );
  }

  // ── Loading state (initial load) ────────────────────────────
  if (dashLoading || statsLoading) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
        <PageHeader
          title={t("attendance.performanceTitle")}
          subtitle={t("attendance.performanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.listTitle"), to: "/attendance" },
            { label: t("attendance.performanceTitle") },
          ]}
        />
        <PageLoading message={t("attendance.performance.loadingPerformance")} />
      </Box>
    );
  }

  // ── Error state ─────────────────────────────────────────────
  if (dashError || statsError) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
        <PageHeader
          title={t("attendance.performanceTitle")}
          subtitle={t("attendance.performanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.listTitle"), to: "/attendance" },
            { label: t("attendance.performanceTitle") },
          ]}
        />
        <PageError message={t("attendance.performance.loadError")} />
      </Box>
    );
  }

  // ── Empty state ─────────────────────────────────────────────
  if (!dash || !stats) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
        <PageHeader
          title={t("attendance.performanceTitle")}
          subtitle={t("attendance.performanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.listTitle"), to: "/attendance" },
            { label: t("attendance.performanceTitle") },
          ]}
          actions={
            <PeriodSelector
              year={selectedYear}
              month={selectedMonth}
              yearOptions={yearOptions}
              onYearChange={setSelectedYear}
              onMonthChange={setSelectedMonth}
              language={language}
            />
          }
        />
        <EmptyState
          icon={<Assessment sx={{ fontSize: "3rem" }} />}
          title={t("attendance.performance.noData")}
          description={t("attendance.performance.noDataDescription")}
        />
      </Box>
    );
  }

  // ── Score distribution chart data ───────────────────────────
  const scoreDistributionData = [
    { name: t("attendance.performance.excellentCount"), value: dash.excellentCount },
    { name: t("attendance.performance.goodCount"), value: dash.goodCount },
    { name: t("attendance.performance.averageCount"), value: dash.averageCount },
    { name: t("attendance.performance.weakCount"), value: dash.weakCount },
  ].filter((item) => item.value > 0);

  const hasScoreDistribution = scoreDistributionData.length > 0;
  const hasTopEmployees = topEmployees && topEmployees.length > 0;
  const hasLowEmployees = lowEmployees && lowEmployees.length > 0;
  const hasEmpSummary = empSummary && empSummary.length > 0;
  const hasDeptSummary = deptSummary && deptSummary.length > 0;

  return (
    <Box sx={{ py: 4, px: 1 }}>
      {/* ═══ Page Header ═══ */}
      <PageHeader
        title={t("attendance.performanceTitle")}
        subtitle={t("attendance.performanceDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/" },
          { label: t("attendance.listTitle"), to: "/attendance" },
          { label: t("attendance.performanceTitle") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={exporting ? <CircularProgress size={16} /> : <DownloadIcon />}
              onClick={handleExport}
              disabled={exporting || (!empSummary?.length && !deptSummary?.length)}
              sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}
            >
              {exporting ? t("attendance.performance.exporting") : t("attendance.performance.exportReport")}
            </Button>
            <PeriodSelector
              year={selectedYear}
              month={selectedMonth}
              yearOptions={yearOptions}
              onYearChange={setSelectedYear}
              onMonthChange={setSelectedMonth}
              language={language}
            />
          </Box>
        }
      />

      {/* ═══ KPI Row ═══ */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={{ xs: 1.5, sm: 2 }}>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
              icon={<Groups fontSize="small" />}
              label={t("attendance.performance.totalEmployees")}
              value={dash.totalEmployees}
              color={theme.palette.primary.main}
              lightColor={isDark ? "rgba(79,70,229,0.15)" : "primary.light"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
              icon={<CheckCircle fontSize="small" />}
              label={t("attendance.performance.evaluatedEmployees")}
              value={dash.evaluatedEmployees}
              color={isDark ? "#4ade80" : "#16A34A"}
              lightColor={isDark ? "rgba(22,163,74,0.15)" : "#DCFCE7"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
              icon={<Assessment fontSize="small" />}
              label={t("attendance.performance.averageScore")}
              value={dash.averageScore.toFixed(1)}
              color={getScoreColor(dash.averageScore, isDark)}
              lightColor={isDark ? "rgba(14,165,233,0.15)" : "#E0F2FE"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
              icon={<EmojiEvents fontSize="small" />}
              label={t("attendance.performance.highestScore")}
              value={dash.highestScore}
              color={isDark ? "#4ade80" : "#16A34A"}
              lightColor={isDark ? "rgba(22,163,74,0.15)" : "#DCFCE7"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
              icon={<Warning fontSize="small" />}
              label={t("attendance.performance.totalPenaltyPoints")}
              value={dash.totalPenaltyPoints.toFixed(1)}
              color={isDark ? "#f87171" : "#DC2626"}
              lightColor={isDark ? "rgba(220,38,38,0.15)" : "#FEE2E2"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
              icon={<Warning fontSize="small" />}
              label={t("attendance.performance.totalLateMinutes")}
              value={dash.totalLateMinutes}
              color={theme.palette.warning.main}
              lightColor={isDark ? "rgba(245,158,11,0.15)" : "#FEF3C7"}
            />
          </Grid>
        </Grid>
      </Box>

      {/* ═══ Dashboard Summary & Score Distribution ═══ */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: hasScoreDistribution ? 7 : 12 }}>
          <SectionCard title={t("attendance.performance.dashboardSummary")}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 4 }}>
                <StatItem
                  label={t("attendance.performance.lowestScore")}
                  value={dash.lowestScore}
                  color={getScoreColor(dash.lowestScore, isDark)}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <StatItem
                  label={t("attendance.performance.totalAbsentDays")}
                  value={dash.totalAbsentDays}
                  color={isDark ? "#f87171" : "#DC2626"}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <StatItem
                  label={t("attendance.performance.totalLostTimeMinutes")}
                  value={dash.totalLostTimeMinutes}
                  color={theme.palette.warning.main}
                />
              </Grid>
              {stats && (
                <>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <StatItem
                      label={t("attendance.performance.excellentCount")}
                      value={stats.excellentEmployees}
                      color={isDark ? "#4ade80" : "#16A34A"}
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <StatItem
                      label={t("attendance.performance.goodCount")}
                      value={stats.goodEmployees}
                      color={isDark ? "#38bdf8" : "#0EA5E9"}
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <StatItem
                      label={t("attendance.performance.weakCount")}
                      value={stats.weakEmployees}
                      color={isDark ? "#f87171" : "#DC2626"}
                    />
                  </Grid>
                </>
              )}
            </Grid>
          </SectionCard>
        </Grid>

        {hasScoreDistribution && (
          <Grid size={{ xs: 12, md: 5 }}>
            <SectionCard title={t("attendance.performance.scoreDistribution")} noPadding>
              <Box sx={{ p: 3, display: "flex", alignItems: "center", gap: 3 }}>
                <Box sx={{ width: 160, height: 160, flexShrink: 0 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={scoreDistributionData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {scoreDistributionData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => [String(value), ""]}
                        contentStyle={{
                          backgroundColor: isDark ? "#172033" : "#ffffff",
                          border: `1px solid ${isDark ? "#1E293B" : "#E2E8F0"}`,
                          borderRadius: 8,
                          fontSize: "0.8125rem",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                  {scoreDistributionData.map((item, index) => (
                    <Box key={item.name} sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          borderRadius: 0.5,
                          bgcolor: CHART_COLORS[index % CHART_COLORS.length],
                          flexShrink: 0,
                        }}
                      />
                      <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.8125rem" }}>
                        {item.name}
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, ml: "auto" }}>
                        {item.value}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
            </SectionCard>
          </Grid>
        )}
      </Grid>

      {/* ═══ Top / Lowest Performers ═══ */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={t("attendance.performance.topPerformers")} noPadding>
            {topLoading ? (
              <Box sx={{ p: 3 }}>
                <PageLoading />
              </Box>
            ) : !hasTopEmployees ? (
              <Box sx={{ p: 3 }}>
                <Alert severity="info">{t("attendance.performance.noTopData")}</Alert>
              </Box>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t("attendance.performance.employee")}</TableCell>
                      <TableCell>{t("attendance.performance.department")}</TableCell>
                      <TableCell align="right">{t("attendance.performance.score")}</TableCell>
                      <TableCell align="right">{t("attendance.performance.attendanceRate")}</TableCell>
                      <TableCell align="right">{t("attendance.performance.punctualityRate")}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {topEmployees.map((emp) => (
                      <TableRow key={emp.employeeId}>
                        <TableCell>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <EmojiEvents fontSize="small" sx={{ color: "warning.main" }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {emp.employeeName}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {emp.departmentName}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, color: getScoreColor(emp.attendanceScore, isDark) }}
                          >
                            {emp.attendanceScore}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          {emp.attendanceRate.toFixed(1)}%
                        </TableCell>
                        <TableCell align="right">
                          {emp.punctualityRate.toFixed(1)}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={t("attendance.performance.lowestPerformers")} noPadding>
            {lowLoading ? (
              <Box sx={{ p: 3 }}>
                <PageLoading />
              </Box>
            ) : !hasLowEmployees ? (
              <Box sx={{ p: 3 }}>
                <Alert severity="success">{t("attendance.performance.noLowData")}</Alert>
              </Box>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t("attendance.performance.employee")}</TableCell>
                      <TableCell>{t("attendance.performance.department")}</TableCell>
                      <TableCell align="right">{t("attendance.performance.score")}</TableCell>
                      <TableCell align="right">{t("attendance.performance.attendanceRate")}</TableCell>
                      <TableCell align="right">{t("attendance.performance.punctualityRate")}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {lowEmployees.map((emp) => (
                      <TableRow key={emp.employeeId}>
                        <TableCell>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Warning fontSize="small" sx={{ color: "error.main" }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {emp.employeeName}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {emp.departmentName}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, color: getScoreColor(emp.attendanceScore, isDark) }}
                          >
                            {emp.attendanceScore}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          {emp.attendanceRate.toFixed(1)}%
                        </TableCell>
                        <TableCell align="right">
                          {emp.punctualityRate.toFixed(1)}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </SectionCard>
        </Grid>
      </Grid>

      {/* ═══ Employee Performance Summary Table ═══ */}
      {hasEmpSummary && (
        <Box sx={{ mb: 3 }}>
          <SectionCard title={t("attendance.performance.employeeSummary")} noPadding>
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t("attendance.performance.employee")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.score")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.presentDays")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.absentDays")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.partialAttendance")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.lateMinutes")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.lostTimeMinutes")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.earlyLeaveDays")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.annualLeave")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.sickLeave")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.unpaidLeave")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.penaltyPoints")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {empSummary.map((emp: AttendancePerformanceSummaryDto) => (
                    <TableRow key={emp.employeeId}>
                      <TableCell>
                        <MuiLink
                          component={RouterLink}
                          to={`/attendance/performance/employee/${emp.employeeId}`}
                          sx={{ textDecoration: "none", color: "inherit" }}
                        >
                          <Typography variant="body2" sx={{ fontWeight: 500, "&:hover": { color: "primary.main" } }}>
                            {emp.employeeName}
                          </Typography>
                        </MuiLink>
                      </TableCell>
                      <TableCell align="right">
                        <ScoreChip score={emp.attendanceScore} isDark={isDark} />
                      </TableCell>
                      <TableCell align="right">{emp.presentDays}</TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={emp.absentDays > 0 ? "error.main" : undefined}
                          sx={{ fontWeight: emp.absentDays > 0 ? 600 : 400 }}
                        >
                          {emp.absentDays}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">{emp.partialAttendanceDays}</TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={emp.totalLateMinutes > 0 ? "warning.main" : undefined}
                          sx={{ fontWeight: emp.totalLateMinutes > 0 ? 600 : 400 }}
                        >
                          {emp.totalLateMinutes}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={emp.totalLostTimeMinutes > 0 ? "warning.main" : undefined}
                          sx={{ fontWeight: emp.totalLostTimeMinutes > 0 ? 600 : 400 }}
                        >
                          {emp.totalLostTimeMinutes}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">{emp.earlyLeaveDays}</TableCell>
                      <TableCell align="right">{emp.annualLeaveDays}</TableCell>
                      <TableCell align="right">{emp.sickLeaveDays}</TableCell>
                      <TableCell align="right">{emp.unpaidLeaveDays}</TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={emp.totalPenaltyPoints > 0 ? "error.main" : undefined}
                          sx={{ fontWeight: emp.totalPenaltyPoints > 0 ? 600 : 400 }}
                        >
                          {emp.totalPenaltyPoints.toFixed(1)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </SectionCard>
        </Box>
      )}

      {/* ═══ Department Performance Table ═══ */}
      {hasDeptSummary && (
        <Box sx={{ mb: 3 }}>
          <SectionCard title={t("attendance.performance.departmentPerformance")} noPadding>
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t("attendance.performance.department")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.employeesCount")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.score")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.totalPresentDays")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.totalAbsentDays")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.totalPartialDays")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.lateMinutes")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.lostTimeMinutes")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.totalEarlyLeaveMinutes")}</TableCell>
                    <TableCell align="right">{t("attendance.performance.penaltyPoints")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {deptSummary.map((dept) => (
                    <TableRow key={dept.departmentId}>
                      <TableCell>
                        <MuiLink
                          component={RouterLink}
                          to={`/attendance/performance/department/${dept.departmentId}`}
                          sx={{ textDecoration: "none", color: "inherit" }}
                        >
                          <Typography variant="body2" sx={{ fontWeight: 500, "&:hover": { color: "primary.main" } }}>
                            {dept.departmentName}
                          </Typography>
                        </MuiLink>
                      </TableCell>
                      <TableCell align="right">{dept.employeesCount}</TableCell>
                      <TableCell align="right">
                        <ScoreChip score={dept.averageScore} isDark={isDark} />
                      </TableCell>
                      <TableCell align="right">{dept.totalPresentDays}</TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={dept.totalAbsentDays > 0 ? "error.main" : undefined}
                          sx={{ fontWeight: dept.totalAbsentDays > 0 ? 600 : 400 }}
                        >
                          {dept.totalAbsentDays}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">{dept.totalPartialAttendanceDays}</TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={dept.totalLateMinutes > 0 ? "warning.main" : undefined}
                          sx={{ fontWeight: dept.totalLateMinutes > 0 ? 600 : 400 }}
                        >
                          {dept.totalLateMinutes}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={dept.totalLostTimeMinutes > 0 ? "warning.main" : undefined}
                          sx={{ fontWeight: dept.totalLostTimeMinutes > 0 ? 600 : 400 }}
                        >
                          {dept.totalLostTimeMinutes}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">{dept.totalEarlyLeaveMinutes}</TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={dept.totalPenaltyPoints > 0 ? "error.main" : undefined}
                          sx={{ fontWeight: dept.totalPenaltyPoints > 0 ? 600 : 400 }}
                        >
                          {dept.totalPenaltyPoints.toFixed(1)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </SectionCard>
        </Box>
      )}
    </Box>
  );
}

// ── Helper sub-components ──────────────────────────────────────

function PeriodSelector({
  year,
  month,
  yearOptions,
  onYearChange,
  onMonthChange,
  language,
}: {
  year: number;
  month: number;
  yearOptions: number[];
  onYearChange: (y: number) => void;
  onMonthChange: (m: number) => void;
  language: string;
}) {
  return (
    <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
      <FormControl size="small" sx={{ minWidth: 90 }}>
        <Select
          value={year}
          onChange={(e) => onYearChange(e.target.value as number)}
        >
          {yearOptions.map((y) => (
            <MenuItem key={y} value={y}>
              {y}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <Select
          value={month}
          onChange={(e) => onMonthChange(e.target.value as number)}
        >
          {MONTHS.map((m) => (
            <MenuItem key={m} value={m}>
              {getMonthName(m, language)}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}

function StatItem({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 700, color, lineHeight: 1.2 }}>
        {value}
      </Typography>
      <Typography
        variant="body2"
        sx={{ color: "text.secondary", fontSize: "0.75rem", fontWeight: 500 }}
      >
        {label}
      </Typography>
    </Box>
  );
}

function ScoreChip({ score, isDark }: { score: number; isDark: boolean }) {
  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        px: 1,
        py: 0.25,
        borderRadius: 1,
        bgcolor: isDark
          ? `${getScoreColor(score, true)}22`
          : `${getScoreColor(score, false)}15`,
        color: getScoreColor(score, isDark),
      }}
    >
      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "0.8125rem" }}>
        {score}
      </Typography>
    </Box>
  );
}
