import Assessment from "@mui/icons-material/Assessment";
import EmojiEvents from "@mui/icons-material/EmojiEvents";
import Analytics from "@mui/icons-material/Analytics";
import TrendingUp from "@mui/icons-material/TrendingUp";
import {
  Avatar,
  Box,
  Button,
  FormControl,
  Grid,
  Link as MuiLink,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { lighten, alpha } from "@mui/material/styles";
import { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { chartTokens } from "../../../app/theme/tokens";
import { useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";
import { AccessDenied, EmptyState, PageError, PageHeader, PageShell, PageLoading, SectionCard, StatCard , TableRegion } from "../../../components";
import { ScoreChip } from "../components/ScoreChip";
import { useEmployee } from "../../employee/hooks/useEmployee";
import { getInitials } from "../../employee/utils/photoUtils";
import { useAttendancePerformanceHistory } from "../hooks/useAttendancePerformance";
import type { AttendancePerformanceDto } from "../types/attendance.types";
import { getScoreColor } from "../utils/scoreColor";

const MONTH_KEYS = [
  "jan", "feb", "mar", "apr", "may", "jun",
  "jul", "aug", "sep", "oct", "nov", "dec",
] as const;

function getMonthShort(month: number, t: (key: string) => string): string {
  return t(`attendance.months.${MONTH_KEYS[month - 1]}`);
}

// â”€â”€ Period Filter â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function PeriodFilter({
  selectedYear,
  selectedMonth,
  availableYears,
  availableMonths,
  onYearChange,
  onMonthChange,
  t,
}: {
  selectedYear: number | null;
  selectedMonth: number | null;
  availableYears: number[];
  availableMonths: number[];
  onYearChange: (year: number | null) => void;
  onMonthChange: (month: number | null) => void;
  t: (key: string) => string;
}) {
  return (
    <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
      <FormControl size="small" sx={{ minWidth: 110 }}>
        <Select
          value={selectedYear ?? "all"}
          onChange={(e) => {
            const val = e.target.value;
            onYearChange(val === "all" ? null : Number(val));
            onMonthChange(null);
          }}
        >
          <MenuItem value="all">
            {t("attendance.performanceHistory.allYears")}
          </MenuItem>
          {availableYears.map((y) => (
            <MenuItem key={y} value={y}>
              {y}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      {selectedYear !== null && (
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <Select
            value={selectedMonth ?? "all"}
            onChange={(e) => {
              const val = e.target.value;
              onMonthChange(val === "all" ? null : Number(val));
            }}
          >
            <MenuItem value="all">
              {t("attendance.performanceHistory.allMonths")}
            </MenuItem>
            {availableMonths.map((m) => (
              <MenuItem key={m} value={m}>
                {t(`attendance.months.${MONTH_KEYS[m - 1]}`)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}
    </Box>
  );
}

// â”€â”€ Main Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function AttendanceEmployeePerformanceHistoryPage() {
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const accent = (main: string) => (isDark ? lighten(main, 0.3) : main);

  const { employeeId } = useParams<{ employeeId: string }>();
  const id = Number(employeeId);

  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.attendancePerformance.view,
  );

  const { data: empData, isLoading: empLoading } = useEmployee(id);
  const employee = empData?.data;

  const {
    data: historyData,
    isLoading: historyLoading,
    isError: historyError,
  } = useAttendancePerformanceHistory(id);
  const history = historyData?.data;

  // â”€â”€ Derived filter data â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const availableYears = useMemo(() => {
    if (!history) return [];
    const years = new Set(history.map((r: AttendancePerformanceDto) => r.year));
    return Array.from(years).sort((a, b) => b - a);
  }, [history]);

  const availableMonths = useMemo(() => {
    if (!history || selectedYear === null) return [];
    const months = new Set(
      history
        .filter((r: AttendancePerformanceDto) => r.year === selectedYear)
        .map((r: AttendancePerformanceDto) => r.month),
    );
    return Array.from(months).sort((a, b) => a - b);
  }, [history, selectedYear]);

  const filteredHistory = useMemo(() => {
    if (!history) return [];
    return history.filter((record: AttendancePerformanceDto) => {
      if (selectedYear !== null && record.year !== selectedYear) return false;
      if (selectedMonth !== null && record.month !== selectedMonth) return false;
      return true;
    });
  }, [history, selectedYear, selectedMonth]);

  const sortedHistory = useMemo(() => {
    return [...filteredHistory].sort(
      (a: AttendancePerformanceDto, b: AttendancePerformanceDto) =>
        a.year - b.year || a.month - b.month,
    );
  }, [filteredHistory]);

  // â”€â”€ KPI computations â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const latestRecord = useMemo(() => {
    if (sortedHistory.length === 0) return null;
    return sortedHistory[sortedHistory.length - 1];
  }, [sortedHistory]);

  const bestRecord = useMemo(() => {
    if (sortedHistory.length === 0) return null;
    return sortedHistory.reduce((best: AttendancePerformanceDto, cur: AttendancePerformanceDto) =>
      cur.attendanceScore > best.attendanceScore ? cur : best,
    );
  }, [sortedHistory]);

  const averageScore = useMemo(() => {
    if (sortedHistory.length === 0) return null;
    const total = sortedHistory.reduce(
      (sum: number, r: AttendancePerformanceDto) => sum + r.attendanceScore,
      0,
    );
    return total / sortedHistory.length;
  }, [sortedHistory]);

  // â”€â”€ Chart data â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const chartData = useMemo(() => {
    return sortedHistory.map((record: AttendancePerformanceDto) => ({
      label: `${getMonthShort(record.month, t)} ${record.year}`,
      score: record.attendanceScore,
      sortKey: record.year * 100 + record.month,
    }));
  }, [sortedHistory, t]);

  // â”€â”€ Analytics data (all derived from sortedHistory) â”€â”€â”€â”€â”€â”€â”€â”€

  const formatMinutes = (minutes: number): string => {
    if (minutes < 60) return `${minutes}m`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  const attendanceTrendData = useMemo(() => {
    return sortedHistory.map((r: AttendancePerformanceDto) => ({
      label: `${getMonthShort(r.month, t)} ${r.year}`,
      present: r.presentDays,
      absent: r.absentDays,
      partial: r.partialAttendanceDays,
    }));
  }, [sortedHistory, t]);

  const penaltyTrendData = useMemo(() => {
    return sortedHistory.map((r: AttendancePerformanceDto) => ({
      label: `${getMonthShort(r.month, t)} ${r.year}`,
      penalties: r.totalPenaltyPoints,
    }));
  }, [sortedHistory, t]);

  const timePunctualityData = useMemo(() => {
    return sortedHistory.map((r: AttendancePerformanceDto) => ({
      label: `${getMonthShort(r.month, t)} ${r.year}`,
      lateMinutes: r.totalLateMinutes,
      lostTimeMinutes: r.totalLostTimeMinutes,
      earlyLeaveDays: r.earlyLeaveDays,
    }));
  }, [sortedHistory, t]);

  const leaveHistoryData = useMemo(() => {
    return sortedHistory.map((r: AttendancePerformanceDto) => ({
      label: `${getMonthShort(r.month, t)} ${r.year}`,
      annual: r.annualLeaveDays,
      sick: r.sickLeaveDays,
      unpaid: r.unpaidLeaveDays,
    }));
  }, [sortedHistory, t]);

  const exceptionsData = useMemo(() => {
    return sortedHistory.map((r: AttendancePerformanceDto) => ({
      label: `${getMonthShort(r.month, t)} ${r.year}`,
      missingCheckIn: r.missingCheckInCount,
      missingCheckOut: r.missingCheckOutCount,
      earlyLeave: r.earlyLeaveDays,
    }));
  }, [sortedHistory, t]);

  // â”€â”€ Breadcrumbs â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const breadcrumbs = useMemo(
    () => [
      { label: t("common.home"), to: "/" },
      {
        label: t("attendance.performanceTitle"),
        to: "/attendance/performance",
      },
      {
        label: employee?.fullName ?? t("attendance.performance.employee"),
        to: employee
          ? `/attendance/performance/employee/${employee.id}`
          : undefined,
      },
      { label: t("attendance.performanceHistory.title") },
    ],
    [t, employee],
  );

  // â”€â”€ Invalid employee ID â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (!id || isNaN(id)) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performanceHistory.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageError message={t("attendance.performanceHistory.invalidEmployee")} />
      </PageShell>
    );
  }

  // â”€â”€ Permission gate â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (!canView) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performanceHistory.title")}
          breadcrumbs={breadcrumbs}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  // â”€â”€ Loading state â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (empLoading || historyLoading) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performanceHistory.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageLoading message={t("attendance.performance.loadingPerformance")} />
      </PageShell>
    );
  }

  // â”€â”€ Error state â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (historyError) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performanceHistory.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageError message={t("attendance.performance.loadError")} />
      </PageShell>
    );
  }

  // â”€â”€ Employee not found â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (!employee) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performanceHistory.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageError message={t("employee.loadError")} />
      </PageShell>
    );
  }

  const hasHistory = filteredHistory.length > 0;
  const hasChart = chartData.length >= 2;

  const gridColor = isDark ? "#1E293B" : "#E2E8F0";
  const textColor = isDark ? "#94A3B8" : "#64748B";

  return (
    <PageShell width="full" padding="page">
      {/* â•â•â• Employee Header â•â•â• */}
      <SectionCard sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: { xs: "flex-start", sm: "center" },
            flexDirection: { xs: "column", sm: "row" },
            gap: 3,
          }}
        >
          <Avatar
            sx={{
              width: 72,
              height: 72,
              fontSize: "1.5rem",
              fontWeight: 700,
              bgcolor: "primary.light",
              color: "primary.dark",
              flexShrink: 0,
            }}
          >
            {getInitials(employee.fullName)}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
              {employee.fullName}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {employee.positionName ?? "â€”"} Â· {employee.departmentName}
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {t("employee.employeeId")}: {employee.id}
            </Typography>
          </Box>
        </Box>
      </SectionCard>

      {/* â•â•â• Page Header â•â•â• */}
      <PageHeader
        title={t("attendance.performanceHistory.title")}
        subtitle={t("attendance.performanceHistory.subtitle")}
        breadcrumbs={breadcrumbs}
        actions={
          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            <Button
              variant="outlined"
              onClick={() => navigate(`/employees/${employee.id}`)}
              sx={{ color: "text.secondary" }}
            >
              {t("common.back")}
            </Button>
            <PeriodFilter
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              availableYears={availableYears}
              availableMonths={availableMonths}
              onYearChange={setSelectedYear}
              onMonthChange={setSelectedMonth}
              t={t}
            />
          </Box>
        }
      />

      {/* â•â•â• Overview KPI Cards â•â•â• */}
      {hasHistory && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5, fontSize: "1rem" }}>
            {t("attendance.performanceHistory.overview")}
          </Typography>
          <Grid container spacing={{ xs: 1.5, sm: 2 }}>
            {/* Latest Performance */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard
                icon={<TrendingUp fontSize="small" />}
                label={t("attendance.performanceHistory.latestPerformance")}
                value={latestRecord ? latestRecord.attendanceScore : "â€”"}
                subtitle={
                  latestRecord
                    ? `${t(`attendance.months.${MONTH_KEYS[latestRecord.month - 1]}`)} ${latestRecord.year}`
                    : undefined
                }
                color={latestRecord ? getScoreColor(latestRecord.attendanceScore, isDark) : textColor}
                lightColor={
                  latestRecord
                    ? isDark
                      ? "rgba(14,165,233,0.15)"
                      : "#E0F2FE"
                    : isDark
                      ? "rgba(148,163,184,0.15)"
                      : "#F1F5F9"
                }
              />
            </Grid>

            {/* Best Performance */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard
                icon={<EmojiEvents fontSize="small" />}
                label={t("attendance.performanceHistory.bestPerformance")}
                value={bestRecord ? bestRecord.attendanceScore : "â€”"}
                subtitle={
                  bestRecord
                    ? `${t(`attendance.months.${MONTH_KEYS[bestRecord.month - 1]}`)} ${bestRecord.year}`
                    : undefined
                }
                color={accent(theme.palette.success.main)}
                lightColor={isDark ? "rgba(22,163,74,0.15)" : "#DCFCE7"}
              />
            </Grid>

            {/* Average Performance */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard
                icon={<Assessment fontSize="small" />}
                label={t("attendance.performanceHistory.averagePerformance")}
                value={averageScore !== null ? averageScore.toFixed(1) : "â€”"}
                subtitle={
                  averageScore !== null
                    ? `${sortedHistory.length} ${t("attendance.performanceHistory.periods")}`
                    : undefined
                }
                color={
                  averageScore !== null
                    ? getScoreColor(averageScore, isDark)
                    : textColor
                }
                lightColor={
                  averageScore !== null
                    ? isDark
                      ? "rgba(14,165,233,0.15)"
                      : "#E0F2FE"
                    : isDark
                      ? "rgba(148,163,184,0.15)"
                      : "#F1F5F9"
                }
              />
            </Grid>
          </Grid>
        </Box>
      )}

      {/* â•â•â• Score Trend Chart â•â•â• */}
      {hasHistory && (
        <Box sx={{ mb: 3 }}>
          <SectionCard
            title={t("attendance.performanceHistory.scoreTrend")}
            noPadding
          >
            {hasChart ? (
              <Box
                sx={{ p: { xs: 2, sm: 3 }, width: "100%", height: { xs: 240, sm: 300 } }}
                role="img"
                aria-label={t("attendance.performanceHistory.scoreTrend")}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{ top: 5, right: 10, left: -10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: textColor }}
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 11, fill: textColor }}
                      tickLine={false}
                      axisLine={false}
                      width={35}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? "#1E293B" : "#ffffff",
                        border: `1px solid ${isDark ? "#334155" : "#E2E8F0"}`,
                        borderRadius: 8,
                        fontSize: 12,
                        boxShadow: isDark
                          ? "0 4px 12px rgba(0,0,0,0.4)"
                          : "0 4px 12px rgba(0,0,0,0.1)",
                      }}
                      labelStyle={{ fontWeight: 600, marginBottom: 4 }}
                      formatter={(value: number) => [String(value), t("attendance.performance.score")]}
                      labelFormatter={(label: string) => label}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      isAnimationActive={!reduceMotion}
                      stroke={theme.palette.primary.main}
                      strokeWidth={2.5}
                      dot={{
                        r: 4,
                        fill: theme.palette.primary.main,
                        stroke: theme.palette.background.paper,
                        strokeWidth: 2,
                      }}
                      activeDot={{
                        r: 6,
                        fill: theme.palette.primary.main,
                        stroke: theme.palette.background.paper,
                        strokeWidth: 2,
                      }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            ) : (
              <Box sx={{ p: 3 }}>
                <EmptyState
                  icon={<Analytics sx={{ fontSize: "2rem" }} />}
                  title={t("attendance.performanceHistory.noDataForPeriod")}
                  description={t("attendance.performanceHistory.noDataForPeriodDescription")}
                />
              </Box>
            )}
          </SectionCard>
        </Box>
      )}

      {/* â•â•â• Attendance Analytics â•â•â• */}
      {hasHistory && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5, fontSize: "1rem" }}>
            {t("attendance.performanceHistory.attendanceAnalytics")}
          </Typography>

          {/* â”€â”€ Attendance Trend â”€â”€ */}
          <SectionCard
            title={t("attendance.performanceHistory.attendanceTrend")}
            subtitle={t("attendance.performanceHistory.attendanceTrendSubtitle")}
            sx={{ mb: 3 }}
            noPadding
          >
            {attendanceTrendData.length >= 1 ? (
              <Box
                sx={{ p: { xs: 2, sm: 3 }, width: "100%", height: { xs: 240, sm: 300 } }}
                role="img"
                aria-label={t("attendance.performanceHistory.attendanceTrend")}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={attendanceTrendData}
                    margin={{ top: 5, right: 10, left: -10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: textColor }}
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: textColor }}
                      tickLine={false}
                      axisLine={false}
                      width={35}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? "#1E293B" : "#ffffff",
                        border: `1px solid ${isDark ? "#334155" : "#E2E8F0"}`,
                        borderRadius: 8,
                        fontSize: 12,
                        boxShadow: isDark
                          ? "0 4px 12px rgba(0,0,0,0.4)"
                          : "0 4px 12px rgba(0,0,0,0.1)",
                      }}
                      labelStyle={{ fontWeight: 600, marginBottom: 4 }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="present"
                      isAnimationActive={!reduceMotion}
                      name={t("attendance.performance.presentDays")}
                      stroke={accent(theme.palette.success.main)}
                      fill={alpha(theme.palette.success.main, isDark ? 0.15 : 0.08)}
                      strokeWidth={2}
                      dot={{ r: 3, fill: accent(theme.palette.success.main), stroke: theme.palette.background.paper, strokeWidth: 2 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="absent"
                      isAnimationActive={!reduceMotion}
                      name={t("attendance.performance.absentDays")}
                      stroke={accent(theme.palette.error.main)}
                      fill={alpha(theme.palette.error.main, isDark ? 0.15 : 0.08)}
                      strokeWidth={2}
                      dot={{ r: 3, fill: accent(theme.palette.error.main), stroke: theme.palette.background.paper, strokeWidth: 2 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="partial"
                      isAnimationActive={!reduceMotion}
                      name={t("attendance.performance.partialAttendance")}
                      stroke={accent(theme.palette.warning.main)}
                      fill={alpha(theme.palette.warning.main, isDark ? 0.15 : 0.08)}
                      strokeWidth={2}
                      dot={{ r: 3, fill: accent(theme.palette.warning.main), stroke: theme.palette.background.paper, strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            ) : (
              <Box sx={{ p: 3 }}>
                <EmptyState
                  icon={<Analytics sx={{ fontSize: "2rem" }} />}
                  title={t("attendance.performanceHistory.noDataForPeriod")}
                  description={t("attendance.performanceHistory.noDataForPeriodDescription")}
                />
              </Box>
            )}
          </SectionCard>

          {/* â”€â”€ Penalty Trend + Time & Punctuality â”€â”€ */}
          <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, lg: 6 }}>
              <SectionCard
                title={t("attendance.performanceHistory.penaltyTrend")}
                subtitle={t("attendance.performanceHistory.penaltyTrendSubtitle")}
                noPadding
                sx={{ height: "100%" }}
              >
                {penaltyTrendData.length >= 1 ? (
                  <Box
                    sx={{ p: { xs: 2, sm: 3 }, width: "100%", height: { xs: 220, sm: 260 } }}
                    role="img"
                    aria-label={t("attendance.performanceHistory.penaltyTrend")}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={penaltyTrendData}
                        margin={{ top: 5, right: 10, left: -10, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                        <XAxis
                          dataKey="label"
                          tick={{ fontSize: 11, fill: textColor }}
                          tickLine={false}
                          axisLine={false}
                          interval="preserveStartEnd"
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: textColor }}
                          tickLine={false}
                          axisLine={false}
                          width={35}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: isDark ? "#1E293B" : "#ffffff",
                            border: `1px solid ${isDark ? "#334155" : "#E2E8F0"}`,
                            borderRadius: 8,
                            fontSize: 12,
                            boxShadow: isDark
                              ? "0 4px 12px rgba(0,0,0,0.4)"
                              : "0 4px 12px rgba(0,0,0,0.1)",
                          }}
                          labelStyle={{ fontWeight: 600, marginBottom: 4 }}
                          formatter={(value: number) => [String(value), t("attendance.performanceHistory.penalties")]}
                        />
                        <Bar
                          dataKey="penalties"
                          isAnimationActive={!reduceMotion}
                          fill={accent(theme.palette.error.main)}
                          radius={[4, 4, 0, 0]}
                          maxBarSize={40}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                ) : (
                  <Box sx={{ p: 3 }}>
                    <EmptyState
                      icon={<Analytics sx={{ fontSize: "2rem" }} />}
                      title={t("attendance.performanceHistory.noDataForPeriod")}
                      description={t("attendance.performanceHistory.noDataForPeriodDescription")}
                    />
                  </Box>
                )}
              </SectionCard>
            </Grid>

            <Grid size={{ xs: 12, lg: 6 }}>
              <SectionCard
                title={t("attendance.performanceHistory.timeAndPunctuality")}
                subtitle={t("attendance.performanceHistory.timeAndPunctualitySubtitle")}
                noPadding
                sx={{ height: "100%" }}
              >
                {timePunctualityData.length >= 1 ? (
                  <Box
                    sx={{ p: { xs: 2, sm: 3 }, width: "100%", height: { xs: 220, sm: 260 } }}
                    role="img"
                    aria-label={t("attendance.performanceHistory.timeAndPunctuality")}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={timePunctualityData}
                        margin={{ top: 5, right: 10, left: -10, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                        <XAxis
                          dataKey="label"
                          tick={{ fontSize: 11, fill: textColor }}
                          tickLine={false}
                          axisLine={false}
                          interval="preserveStartEnd"
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: textColor }}
                          tickLine={false}
                          axisLine={false}
                          width={35}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: isDark ? "#1E293B" : "#ffffff",
                            border: `1px solid ${isDark ? "#334155" : "#E2E8F0"}`,
                            borderRadius: 8,
                            fontSize: 12,
                            boxShadow: isDark
                              ? "0 4px 12px rgba(0,0,0,0.4)"
                              : "0 4px 12px rgba(0,0,0,0.1)",
                          }}
                          labelStyle={{ fontWeight: 600, marginBottom: 4 }}
                          formatter={(value: number, name: string) => {
                            if (name === t("attendance.performance.lateMinutes") || name === t("attendance.performance.lostTimeMinutes")) {
                              return [formatMinutes(value), name];
                            }
                            return [String(value), name];
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                        <Line
                          type="monotone"
                          dataKey="lateMinutes"
                          isAnimationActive={!reduceMotion}
                          name={t("attendance.performance.lateMinutes")}
                          stroke={accent(theme.palette.warning.main)}
                          strokeWidth={2}
                          dot={{ r: 3, fill: accent(theme.palette.warning.main), stroke: theme.palette.background.paper, strokeWidth: 2 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="lostTimeMinutes"
                          isAnimationActive={!reduceMotion}
                          name={t("attendance.performance.lostTimeMinutes")}
                          stroke={accent(theme.palette.error.main)}
                          strokeWidth={2}
                          dot={{ r: 3, fill: accent(theme.palette.error.main), stroke: theme.palette.background.paper, strokeWidth: 2 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="earlyLeaveDays"
                          isAnimationActive={!reduceMotion}
                          name={t("attendance.performance.earlyLeaveDays")}
                          stroke={accent(chartTokens.palette[4])}
                          strokeWidth={2}
                          dot={{ r: 3, fill: accent(chartTokens.palette[4]), stroke: theme.palette.background.paper, strokeWidth: 2 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Box>
                ) : (
                  <Box sx={{ p: 3 }}>
                    <EmptyState
                      icon={<Analytics sx={{ fontSize: "2rem" }} />}
                      title={t("attendance.performanceHistory.noDataForPeriod")}
                      description={t("attendance.performanceHistory.noDataForPeriodDescription")}
                    />
                  </Box>
                )}
              </SectionCard>
            </Grid>
          </Grid>

          {/* â”€â”€ Leave History â”€â”€ */}
          <SectionCard
            title={t("attendance.performanceHistory.leaveHistory")}
            subtitle={t("attendance.performanceHistory.leaveHistorySubtitle")}
            sx={{ mb: 3 }}
            noPadding
          >
            {leaveHistoryData.length >= 1 ? (
              <Box
                sx={{ p: { xs: 2, sm: 3 }, width: "100%", height: { xs: 220, sm: 280 } }}
                role="img"
                aria-label={t("attendance.performanceHistory.leaveHistory")}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={leaveHistoryData}
                    margin={{ top: 5, right: 10, left: -10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: textColor }}
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: textColor }}
                      tickLine={false}
                      axisLine={false}
                      width={35}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? "#1E293B" : "#ffffff",
                        border: `1px solid ${isDark ? "#334155" : "#E2E8F0"}`,
                        borderRadius: 8,
                        fontSize: 12,
                        boxShadow: isDark
                          ? "0 4px 12px rgba(0,0,0,0.4)"
                          : "0 4px 12px rgba(0,0,0,0.1)",
                      }}
                      labelStyle={{ fontWeight: 600, marginBottom: 4 }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                    <Bar
                      dataKey="annual"
                      isAnimationActive={!reduceMotion}
                      name={t("attendance.performanceHistory.annualLeave")}
                      // Light info 2.77:1 < 3:1 → 4.10:1 (SC 1.4.11); dark keeps accent(info.main)
                      fill={isDark ? accent(theme.palette.info.main) : chartTokens.seriesLight.info}
                      stackId="leave"
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="sick"
                      isAnimationActive={!reduceMotion}
                      name={t("attendance.performanceHistory.sickLeave")}
                      fill={accent(theme.palette.warning.main)}
                      stackId="leave"
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="unpaid"
                      isAnimationActive={!reduceMotion}
                      name={t("attendance.performanceHistory.unpaidLeave")}
                      fill={accent(chartTokens.palette[4])}
                      stackId="leave"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            ) : (
              <Box sx={{ p: 3 }}>
                <EmptyState
                  icon={<Analytics sx={{ fontSize: "2rem" }} />}
                  title={t("attendance.performanceHistory.noDataForPeriod")}
                  description={t("attendance.performanceHistory.noDataForPeriodDescription")}
                />
              </Box>
            )}
          </SectionCard>

          {/* â”€â”€ Attendance Exceptions â”€â”€ */}
          <SectionCard
            title={t("attendance.performanceHistory.attendanceExceptions")}
            subtitle={t("attendance.performanceHistory.attendanceExceptionsSubtitle")}
            noPadding
          >
            {exceptionsData.length >= 1 ? (
              <Box
                sx={{ p: { xs: 2, sm: 3 }, width: "100%", height: { xs: 220, sm: 280 } }}
                role="img"
                aria-label={t("attendance.performanceHistory.attendanceExceptions")}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={exceptionsData}
                    margin={{ top: 5, right: 10, left: -10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: textColor }}
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: textColor }}
                      tickLine={false}
                      axisLine={false}
                      width={35}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? "#1E293B" : "#ffffff",
                        border: `1px solid ${isDark ? "#334155" : "#E2E8F0"}`,
                        borderRadius: 8,
                        fontSize: 12,
                        boxShadow: isDark
                          ? "0 4px 12px rgba(0,0,0,0.4)"
                          : "0 4px 12px rgba(0,0,0,0.1)",
                      }}
                      labelStyle={{ fontWeight: 600, marginBottom: 4 }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                    <Bar
                      dataKey="missingCheckIn"
                      isAnimationActive={!reduceMotion}
                      name={t("attendance.performance.missingCheckIn")}
                      fill={accent(theme.palette.error.main)}
                      radius={[4, 4, 0, 0]}
                      maxBarSize={32}
                    />
                    <Bar
                      dataKey="missingCheckOut"
                      isAnimationActive={!reduceMotion}
                      name={t("attendance.performance.missingCheckOut")}
                      fill={accent(theme.palette.warning.main)}
                      radius={[4, 4, 0, 0]}
                      maxBarSize={32}
                    />
                    <Bar
                      dataKey="earlyLeave"
                      isAnimationActive={!reduceMotion}
                      name={t("attendance.performance.earlyLeaveDays")}
                      fill={accent(chartTokens.palette[4])}
                      radius={[4, 4, 0, 0]}
                      maxBarSize={32}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            ) : (
              <Box sx={{ p: 3 }}>
                <EmptyState
                  icon={<Analytics sx={{ fontSize: "2rem" }} />}
                  title={t("attendance.performanceHistory.noDataForPeriod")}
                  description={t("attendance.performanceHistory.noDataForPeriodDescription")}
                />
              </Box>
            )}
          </SectionCard>
        </Box>
      )}

      {/* â•â•â• Historical Performance Table â•â•â• */}
      {hasHistory ? (
        <SectionCard
          title={t("attendance.performance.performanceHistory")}
          noPadding
        >
          <TableRegion label={t("attendance.performanceTitle")}>
            <Table size="small" aria-label={t("attendance.performance.performanceHistory")}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("attendance.performance.period")}</TableCell>
                  <TableCell align="right">
                    {t("attendance.performance.score")}
                  </TableCell>
                  <TableCell align="right">
                    {t("attendance.performance.presentDays")}
                  </TableCell>
                  <TableCell align="right">
                    {t("attendance.performance.absentDays")}
                  </TableCell>
                  <TableCell align="right">
                    {t("attendance.performance.partialAttendance")}
                  </TableCell>
                  <TableCell align="right">
                    {t("attendance.performance.lateMinutes")}
                  </TableCell>
                  <TableCell align="right">
                    {t("attendance.performance.lostTimeMinutes")}
                  </TableCell>
                  <TableCell align="right">
                    {t("attendance.performance.earlyLeaveDays")}
                  </TableCell>
                  <TableCell align="right">
                    {t("attendance.performanceHistory.leaveDays")}
                  </TableCell>
                  <TableCell align="right">
                    {t("attendance.performance.penaltyPoints")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredHistory.map(
                  (record: AttendancePerformanceDto) => (
                    <TableRow
                      key={`${record.year}-${record.month}`}
                      hover
                    >
                      <TableCell>
                        <MuiLink
                          component={RouterLink}
                          to={`/attendance/performance/employee/${id}/history/${record.year}/${record.month}`}
                          sx={{
                            fontWeight: 500,
                            textDecoration: "none",
                            color: "text.primary",
                            "&:hover": { color: "primary.main", textDecoration: "underline" },
                          }}
                        >
                          {t(`attendance.months.${MONTH_KEYS[record.month - 1]}`)} {record.year}
                        </MuiLink>
                      </TableCell>
                      <TableCell align="right">
                        <ScoreChip
                          score={record.attendanceScore}
                          isDark={isDark}
                        />
                      </TableCell>
                      <TableCell align="right">{record.presentDays}</TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={
                            record.absentDays > 0 ? "error.main" : undefined
                          }
                          sx={{
                            fontWeight: record.absentDays > 0 ? 600 : 400,
                          }}
                        >
                          {record.absentDays}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        {record.partialAttendanceDays}
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={
                            record.totalLateMinutes > 0
                              ? "warning.main"
                              : undefined
                          }
                          sx={{
                            fontWeight:
                              record.totalLateMinutes > 0 ? 600 : 400,
                          }}
                        >
                          {record.totalLateMinutes}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={
                            record.totalLostTimeMinutes > 0
                              ? "warning.main"
                              : undefined
                          }
                          sx={{
                            fontWeight:
                              record.totalLostTimeMinutes > 0 ? 600 : 400,
                          }}
                        >
                          {record.totalLostTimeMinutes}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        {record.earlyLeaveDays}
                      </TableCell>
                      <TableCell align="right">
                        {record.annualLeaveDays +
                          record.sickLeaveDays +
                          record.unpaidLeaveDays}
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          color={
                            record.totalPenaltyPoints > 0
                              ? "error.main"
                              : undefined
                          }
                          sx={{
                            fontWeight:
                              record.totalPenaltyPoints > 0 ? 600 : 400,
                          }}
                        >
                          {record.totalPenaltyPoints.toFixed(1)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ),
                )}
              </TableBody>
            </Table>
          </TableRegion>
        </SectionCard>
      ) : (
        <EmptyState
          icon={<Assessment sx={{ fontSize: "3rem" }} />}
          title={
            history && history.length > 0
              ? t("attendance.performanceHistory.noDataForPeriod")
              : t("attendance.performanceHistory.noHistory")
          }
          description={
            history && history.length > 0
              ? t("attendance.performanceHistory.noDataForPeriodDescription")
              : t("attendance.performanceHistory.noHistoryDescription")
          }
        />
      )}
    </PageShell>
  );
}
