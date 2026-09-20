import Assessment from "@mui/icons-material/Assessment";
import CheckCircle from "@mui/icons-material/CheckCircle";
import DownloadIcon from "@mui/icons-material/Download";
import Groups from "@mui/icons-material/Groups";
import Warning from "@mui/icons-material/Warning";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  Grid,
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
  DetailRow,
} from "../../../components";
import { useAttendancePerformanceMonth } from "../hooks/useAttendancePerformance";
import { useAttendancePerformanceHistory } from "../hooks/useAttendancePerformance";
import { exportEmployeePerformance } from "../utils/exportPerformance";
import type { AttendancePerformanceDto } from "../types/attendance.types";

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

interface AttendanceEmployeePerformancePageProps {
  employeeId?: number;
}

export function AttendanceEmployeePerformancePage({
  employeeId,
}: AttendanceEmployeePerformancePageProps) {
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
  const { data: monthData, isLoading: monthLoading, isError: monthError } =
    useAttendancePerformanceMonth(employeeId ?? 0, selectedYear, selectedMonth);
  const performance = monthData?.data;

  const { data: historyData } =
    useAttendancePerformanceHistory(employeeId ?? 0);
  const history = historyData?.data;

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

  // ── Permission gate ─────────────────────────────────────────
  if (!canView) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
        <PageHeader
          title={t("attendance.performance.employeePerformance")}
          subtitle={t("attendance.performance.employeePerformanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.performanceTitle"), to: "/attendance/performance" },
            { label: t("attendance.performance.employeePerformance") },
          ]}
        />
        <PageError message={t("attendance.performance.noPermission")} />
      </Box>
    );
  }

  // ── No employee selected ────────────────────────────────────
  if (!employeeId) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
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
      </Box>
    );
  }

  // ── Loading state ───────────────────────────────────────────
  if (monthLoading) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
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
      </Box>
    );
  }

  // ── Error state ─────────────────────────────────────────────
  if (monthError) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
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
      </Box>
    );
  }

  // ── Empty state ─────────────────────────────────────────────
  if (!performance) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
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

  const hasHistory = history && history.length > 0;

  return (
    <Box sx={{ py: 4, px: 1 }}>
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
              icon={<Assessment fontSize="small" />}
              label={t("attendance.performance.score")}
              value={performance.attendanceScore}
              color={getScoreColor(performance.attendanceScore, isDark)}
              lightColor={isDark ? "rgba(14,165,233,0.15)" : "#E0F2FE"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
              icon={<CheckCircle fontSize="small" />}
              label={t("attendance.performance.presentDays")}
              value={performance.presentDays}
              color={isDark ? "#4ade80" : "#16A34A"}
              lightColor={isDark ? "rgba(22,163,74,0.15)" : "#DCFCE7"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
              icon={<Warning fontSize="small" />}
              label={t("attendance.performance.absentDays")}
              value={performance.absentDays}
              color={isDark ? "#f87171" : "#DC2626"}
              lightColor={isDark ? "rgba(220,38,38,0.15)" : "#FEE2E2"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
              icon={<Warning fontSize="small" />}
              label={t("attendance.performance.totalPenaltyPoints")}
              value={performance.totalPenaltyPoints.toFixed(1)}
              color={isDark ? "#f87171" : "#DC2626"}
              lightColor={isDark ? "rgba(220,38,38,0.15)" : "#FEE2E2"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
              icon={<Warning fontSize="small" />}
              label={t("attendance.performance.totalLateMinutes")}
              value={performance.totalLateMinutes}
              color={theme.palette.warning.main}
              lightColor={isDark ? "rgba(245,158,11,0.15)" : "#FEF3C7"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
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
            <TableContainer sx={{ overflowX: "auto" }}>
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
                          {getMonthName(item.month, language)} {item.year}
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
