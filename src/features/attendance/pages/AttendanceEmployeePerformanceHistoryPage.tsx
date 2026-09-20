import Assessment from "@mui/icons-material/Assessment";
import EmojiEvents from "@mui/icons-material/EmojiEvents";
import Analytics from "@mui/icons-material/Analytics";
import TrendingUp from "@mui/icons-material/TrendingUp";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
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
import { useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";
import {
  EmptyState,
  PageError,
  PageHeader,
  PageLoading,
  SectionCard,
} from "../../../components";
import { useEmployee } from "../../employee/hooks/useEmployee";
import { useAttendancePerformanceHistory } from "../hooks/useAttendancePerformance";
import type { AttendancePerformanceDto } from "../types/attendance.types";

const MONTH_NAMES_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const MONTH_NAMES_AR = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

const MONTH_SHORT_EN = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const MONTH_SHORT_AR = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

function getMonthName(month: number, lang: string): string {
  if (lang === "ar") return MONTH_NAMES_AR[month - 1] ?? "";
  return MONTH_NAMES_EN[month - 1] ?? "";
}

function getMonthShort(month: number, lang: string): string {
  if (lang === "ar") return MONTH_SHORT_AR[month - 1] ?? "";
  return MONTH_SHORT_EN[month - 1] ?? "";
}

function getScoreColor(score: number, isDark: boolean): string {
  if (score >= 90) return isDark ? "#4ade80" : "#16A34A";
  if (score >= 75) return isDark ? "#38bdf8" : "#0EA5E9";
  if (score >= 60) return isDark ? "#fbbf24" : "#F59E0B";
  return isDark ? "#f87171" : "#DC2626";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

// ── KPI Card ───────────────────────────────────────────────────

interface KpiCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subtitle?: string;
  color: string;
  lightColor: string;
}

function KpiCard({ icon, label, value, subtitle, color, lightColor }: KpiCardProps) {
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
            {subtitle && (
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontSize: "0.6875rem",
                  lineHeight: 1.3,
                }}
              >
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

// ── Score Chip ─────────────────────────────────────────────────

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

// ── Period Filter ──────────────────────────────────────────────

function PeriodFilter({
  selectedYear,
  selectedMonth,
  availableYears,
  availableMonths,
  onYearChange,
  onMonthChange,
  language,
  t,
}: {
  selectedYear: number | null;
  selectedMonth: number | null;
  availableYears: number[];
  availableMonths: number[];
  onYearChange: (year: number | null) => void;
  onMonthChange: (month: number | null) => void;
  language: string;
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
                {getMonthName(m, language)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}
    </Box>
  );
}

// ── Main Component ─────────────────────────────────────────────

export function AttendanceEmployeePerformanceHistoryPage() {
  const { t, language } = useTranslation();
  const { currentUser } = useAuthStore();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const { employeeId } = useParams<{ employeeId: string }>();
  const id = Number(employeeId);

  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.attendance.view,
  );

  const { data: empData, isLoading: empLoading } = useEmployee(id);
  const employee = empData?.data;

  const {
    data: historyData,
    isLoading: historyLoading,
    isError: historyError,
  } = useAttendancePerformanceHistory(id);
  const history = historyData?.data;

  // ── Derived filter data ────────────────────────────────────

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

  // ── KPI computations ───────────────────────────────────────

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

  // ── Chart data ─────────────────────────────────────────────

  const chartData = useMemo(() => {
    return sortedHistory.map((record: AttendancePerformanceDto) => ({
      label: `${getMonthShort(record.month, language)} ${record.year}`,
      score: record.attendanceScore,
      sortKey: record.year * 100 + record.month,
    }));
  }, [sortedHistory, language]);

  // ── Analytics data (all derived from sortedHistory) ────────

  const formatMinutes = (minutes: number): string => {
    if (minutes < 60) return `${minutes}m`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  const attendanceTrendData = useMemo(() => {
    return sortedHistory.map((r: AttendancePerformanceDto) => ({
      label: `${getMonthShort(r.month, language)} ${r.year}`,
      present: r.presentDays,
      absent: r.absentDays,
      partial: r.partialAttendanceDays,
    }));
  }, [sortedHistory, language]);

  const penaltyTrendData = useMemo(() => {
    return sortedHistory.map((r: AttendancePerformanceDto) => ({
      label: `${getMonthShort(r.month, language)} ${r.year}`,
      penalties: r.totalPenaltyPoints,
    }));
  }, [sortedHistory, language]);

  const timePunctualityData = useMemo(() => {
    return sortedHistory.map((r: AttendancePerformanceDto) => ({
      label: `${getMonthShort(r.month, language)} ${r.year}`,
      lateMinutes: r.totalLateMinutes,
      lostTimeMinutes: r.totalLostTimeMinutes,
      earlyLeaveDays: r.earlyLeaveDays,
    }));
  }, [sortedHistory, language]);

  const leaveHistoryData = useMemo(() => {
    return sortedHistory.map((r: AttendancePerformanceDto) => ({
      label: `${getMonthShort(r.month, language)} ${r.year}`,
      annual: r.annualLeaveDays,
      sick: r.sickLeaveDays,
      unpaid: r.unpaidLeaveDays,
    }));
  }, [sortedHistory, language]);

  const exceptionsData = useMemo(() => {
    return sortedHistory.map((r: AttendancePerformanceDto) => ({
      label: `${getMonthShort(r.month, language)} ${r.year}`,
      missingCheckIn: r.missingCheckInCount,
      missingCheckOut: r.missingCheckOutCount,
      earlyLeave: r.earlyLeaveDays,
    }));
  }, [sortedHistory, language]);

  // ── Breadcrumbs ────────────────────────────────────────────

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

  // ── Invalid employee ID ─────────────────────────────────────
  if (!id || isNaN(id)) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
        <PageHeader
          title={t("attendance.performanceHistory.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageError message={t("attendance.performanceHistory.invalidEmployee")} />
      </Box>
    );
  }

  // ── Permission gate ─────────────────────────────────────────
  if (!canView) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
        <PageHeader
          title={t("attendance.performanceHistory.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageError message={t("attendance.performance.noPermission")} />
      </Box>
    );
  }

  // ── Loading state ───────────────────────────────────────────
  if (empLoading || historyLoading) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
        <PageHeader
          title={t("attendance.performanceHistory.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageLoading message={t("attendance.performance.loadingPerformance")} />
      </Box>
    );
  }

  // ── Error state ─────────────────────────────────────────────
  if (historyError) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
        <PageHeader
          title={t("attendance.performanceHistory.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageError message={t("attendance.performance.loadError")} />
      </Box>
    );
  }

  // ── Employee not found ──────────────────────────────────────
  if (!employee) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
        <PageHeader
          title={t("attendance.performanceHistory.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageError message={t("employee.loadError")} />
      </Box>
    );
  }

  const hasHistory = filteredHistory.length > 0;
  const hasChart = chartData.length >= 2;

  const gridColor = isDark ? "#1E293B" : "#E2E8F0";
  const textColor = isDark ? "#94A3B8" : "#64748B";

  return (
    <Box sx={{ py: 4, px: 1 }}>
      {/* ═══ Employee Header ═══ */}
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
              {employee.positionName ?? "—"} · {employee.departmentName}
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {t("employee.employeeId")}: {employee.id}
            </Typography>
          </Box>
        </Box>
      </SectionCard>

      {/* ═══ Page Header ═══ */}
      <PageHeader
        title={t("attendance.performanceHistory.title")}
        subtitle={t("attendance.performanceHistory.subtitle")}
        breadcrumbs={breadcrumbs}
        actions={
          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            <Button
              variant="outlined"
              onClick={() => navigate(`/employees/${employee.id}`)}
              sx={{ borderColor: "divider", color: "text.secondary" }}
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
              language={language}
              t={t}
            />
          </Box>
        }
      />

      {/* ═══ Overview KPI Cards ═══ */}
      {hasHistory && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5, fontSize: "1rem" }}>
            {t("attendance.performanceHistory.overview")}
          </Typography>
          <Grid container spacing={{ xs: 1.5, sm: 2 }}>
            {/* Latest Performance */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <KpiCard
                icon={<TrendingUp fontSize="small" />}
                label={t("attendance.performanceHistory.latestPerformance")}
                value={latestRecord ? latestRecord.attendanceScore : "—"}
                subtitle={
                  latestRecord
                    ? `${getMonthName(latestRecord.month, language)} ${latestRecord.year}`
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
              <KpiCard
                icon={<EmojiEvents fontSize="small" />}
                label={t("attendance.performanceHistory.bestPerformance")}
                value={bestRecord ? bestRecord.attendanceScore : "—"}
                subtitle={
                  bestRecord
                    ? `${getMonthName(bestRecord.month, language)} ${bestRecord.year}`
                    : undefined
                }
                color={isDark ? "#4ade80" : "#16A34A"}
                lightColor={isDark ? "rgba(22,163,74,0.15)" : "#DCFCE7"}
              />
            </Grid>

            {/* Average Performance */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <KpiCard
                icon={<Assessment fontSize="small" />}
                label={t("attendance.performanceHistory.averagePerformance")}
                value={averageScore !== null ? averageScore.toFixed(1) : "—"}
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

      {/* ═══ Score Trend Chart ═══ */}
      {hasHistory && (
        <Box sx={{ mb: 3 }}>
          <SectionCard
            title={t("attendance.performanceHistory.scoreTrend")}
            noPadding
          >
            {hasChart ? (
              <Box sx={{ p: { xs: 2, sm: 3 }, width: "100%", height: { xs: 240, sm: 300 } }}>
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
                      stroke={theme.palette.primary.main}
                      strokeWidth={2.5}
                      dot={{
                        r: 4,
                        fill: theme.palette.primary.main,
                        stroke: isDark ? "#0B1120" : "#ffffff",
                        strokeWidth: 2,
                      }}
                      activeDot={{
                        r: 6,
                        fill: theme.palette.primary.main,
                        stroke: isDark ? "#0B1120" : "#ffffff",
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

      {/* ═══ Attendance Analytics ═══ */}
      {hasHistory && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5, fontSize: "1rem" }}>
            {t("attendance.performanceHistory.attendanceAnalytics")}
          </Typography>

          {/* ── Attendance Trend ── */}
          <SectionCard
            title={t("attendance.performanceHistory.attendanceTrend")}
            subtitle={t("attendance.performanceHistory.attendanceTrendSubtitle")}
            sx={{ mb: 3 }}
            noPadding
          >
            {attendanceTrendData.length >= 1 ? (
              <Box sx={{ p: { xs: 2, sm: 3 }, width: "100%", height: { xs: 240, sm: 300 } }}>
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
                      name={t("attendance.performance.presentDays")}
                      stroke={isDark ? "#4ade80" : "#16A34A"}
                      fill={isDark ? "rgba(74,222,128,0.15)" : "rgba(22,163,74,0.08)"}
                      strokeWidth={2}
                      dot={{ r: 3, fill: isDark ? "#4ade80" : "#16A34A", stroke: isDark ? "#0B1120" : "#ffffff", strokeWidth: 2 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="absent"
                      name={t("attendance.performance.absentDays")}
                      stroke={isDark ? "#f87171" : "#DC2626"}
                      fill={isDark ? "rgba(248,113,113,0.15)" : "rgba(220,38,38,0.08)"}
                      strokeWidth={2}
                      dot={{ r: 3, fill: isDark ? "#f87171" : "#DC2626", stroke: isDark ? "#0B1120" : "#ffffff", strokeWidth: 2 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="partial"
                      name={t("attendance.performance.partialAttendance")}
                      stroke={isDark ? "#fbbf24" : "#F59E0B"}
                      fill={isDark ? "rgba(251,191,36,0.15)" : "rgba(245,158,11,0.08)"}
                      strokeWidth={2}
                      dot={{ r: 3, fill: isDark ? "#fbbf24" : "#F59E0B", stroke: isDark ? "#0B1120" : "#ffffff", strokeWidth: 2 }}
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

          {/* ── Penalty Trend + Time & Punctuality ── */}
          <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, lg: 6 }}>
              <SectionCard
                title={t("attendance.performanceHistory.penaltyTrend")}
                subtitle={t("attendance.performanceHistory.penaltyTrendSubtitle")}
                noPadding
                sx={{ height: "100%" }}
              >
                {penaltyTrendData.length >= 1 ? (
                  <Box sx={{ p: { xs: 2, sm: 3 }, width: "100%", height: { xs: 220, sm: 260 } }}>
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
                          fill={isDark ? "#f87171" : "#DC2626"}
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
                  <Box sx={{ p: { xs: 2, sm: 3 }, width: "100%", height: { xs: 220, sm: 260 } }}>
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
                          name={t("attendance.performance.lateMinutes")}
                          stroke={isDark ? "#fbbf24" : "#F59E0B"}
                          strokeWidth={2}
                          dot={{ r: 3, fill: isDark ? "#fbbf24" : "#F59E0B", stroke: isDark ? "#0B1120" : "#ffffff", strokeWidth: 2 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="lostTimeMinutes"
                          name={t("attendance.performance.lostTimeMinutes")}
                          stroke={isDark ? "#f87171" : "#DC2626"}
                          strokeWidth={2}
                          dot={{ r: 3, fill: isDark ? "#f87171" : "#DC2626", stroke: isDark ? "#0B1120" : "#ffffff", strokeWidth: 2 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="earlyLeaveDays"
                          name={t("attendance.performance.earlyLeaveDays")}
                          stroke={isDark ? "#a78bfa" : "#7C3AED"}
                          strokeWidth={2}
                          dot={{ r: 3, fill: isDark ? "#a78bfa" : "#7C3AED", stroke: isDark ? "#0B1120" : "#ffffff", strokeWidth: 2 }}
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

          {/* ── Leave History ── */}
          <SectionCard
            title={t("attendance.performanceHistory.leaveHistory")}
            subtitle={t("attendance.performanceHistory.leaveHistorySubtitle")}
            sx={{ mb: 3 }}
            noPadding
          >
            {leaveHistoryData.length >= 1 ? (
              <Box sx={{ p: { xs: 2, sm: 3 }, width: "100%", height: { xs: 220, sm: 280 } }}>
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
                      name={t("attendance.performanceHistory.annualLeave")}
                      fill={isDark ? "#38bdf8" : "#0EA5E9"}
                      stackId="leave"
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="sick"
                      name={t("attendance.performanceHistory.sickLeave")}
                      fill={isDark ? "#fbbf24" : "#F59E0B"}
                      stackId="leave"
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="unpaid"
                      name={t("attendance.performanceHistory.unpaidLeave")}
                      fill={isDark ? "#a78bfa" : "#7C3AED"}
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

          {/* ── Attendance Exceptions ── */}
          <SectionCard
            title={t("attendance.performanceHistory.attendanceExceptions")}
            subtitle={t("attendance.performanceHistory.attendanceExceptionsSubtitle")}
            noPadding
          >
            {exceptionsData.length >= 1 ? (
              <Box sx={{ p: { xs: 2, sm: 3 }, width: "100%", height: { xs: 220, sm: 280 } }}>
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
                      name={t("attendance.performance.missingCheckIn")}
                      fill={isDark ? "#f87171" : "#DC2626"}
                      radius={[4, 4, 0, 0]}
                      maxBarSize={32}
                    />
                    <Bar
                      dataKey="missingCheckOut"
                      name={t("attendance.performance.missingCheckOut")}
                      fill={isDark ? "#fbbf24" : "#F59E0B"}
                      radius={[4, 4, 0, 0]}
                      maxBarSize={32}
                    />
                    <Bar
                      dataKey="earlyLeave"
                      name={t("attendance.performance.earlyLeaveDays")}
                      fill={isDark ? "#a78bfa" : "#7C3AED"}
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

      {/* ═══ Historical Performance Table ═══ */}
      {hasHistory ? (
        <SectionCard
          title={t("attendance.performance.performanceHistory")}
          noPadding
        >
          <TableContainer sx={{ overflowX: "auto" }}>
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
                      sx={{ cursor: "pointer" }}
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
                          {getMonthName(record.month, language)} {record.year}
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
          </TableContainer>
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
    </Box>
  );
}
