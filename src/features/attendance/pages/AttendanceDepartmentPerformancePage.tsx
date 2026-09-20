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
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  LinearProgress,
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
import { useAttendancePerformanceDepartmentsSummary } from "../hooks/useAttendancePerformance";
import { exportDepartmentPerformance } from "../utils/exportPerformance";


const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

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

function getScoreLabel(score: number, t: (key: string) => string): string {
  if (score >= 90) return t("attendance.performance.excellentCount");
  if (score >= 75) return t("attendance.performance.goodCount");
  if (score >= 60) return t("attendance.performance.averageCount");
  return t("attendance.performance.weakCount");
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

function ScoreProgressBar({ score, isDark }: { score: number; isDark: boolean }) {
  return (
    <Box sx={{ width: "100%", mr: 1 }}>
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

interface AttendanceDepartmentPerformancePageProps {
  departmentId?: number;
}

export function AttendanceDepartmentPerformancePage({
  departmentId,
}: AttendanceDepartmentPerformancePageProps) {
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
      <Box sx={{ py: 4, px: 1 }}>
        <PageHeader
          title={t("attendance.performance.departmentPerformanceDetail")}
          subtitle={t("attendance.performance.departmentPerformanceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/" },
            { label: t("attendance.performanceTitle"), to: "/attendance/performance" },
            { label: t("attendance.performance.departmentPerformanceDetail") },
          ]}
        />
        <PageError message={t("attendance.performance.noPermission")} />
      </Box>
    );
  }

  // ── No department selected ──────────────────────────────────
  if (!departmentId) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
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
      </Box>
    );
  }

  // ── Loading state ───────────────────────────────────────────
  if (isLoading) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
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
      </Box>
    );
  }

  // ── Error state ─────────────────────────────────────────────
  if (isError) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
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
      </Box>
    );
  }

  // ── Empty state ─────────────────────────────────────────────
  if (!selectedDepartment) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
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
              language={language}
            />
          }
        />
        <EmptyState
          icon={<BarChartIcon sx={{ fontSize: "3rem" }} />}
          title={t("attendance.performance.noData")}
          description={t("attendance.performance.noDataDescription")}
        />
      </Box>
    );
  }

  const dept = selectedDepartment;

  return (
    <Box sx={{ py: 4, px: 1 }}>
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
              label={t("attendance.performance.averageScore")}
              value={dept.averageScore}
              color={getScoreColor(dept.averageScore, isDark)}
              lightColor={isDark ? "rgba(14,165,233,0.15)" : "#E0F2FE"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
              icon={<Groups fontSize="small" />}
              label={t("attendance.performance.employeesCount")}
              value={dept.employeesCount}
              color={isDark ? "#38bdf8" : "#0EA5E9"}
              lightColor={isDark ? "rgba(14,165,233,0.15)" : "#E0F2FE"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
              icon={<TrendingUp fontSize="small" />}
              label={t("attendance.performance.totalPresentDays")}
              value={dept.totalPresentDays}
              color={isDark ? "#4ade80" : "#16A34A"}
              lightColor={isDark ? "rgba(22,163,74,0.15)" : "#DCFCE7"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
              icon={<TrendingDown fontSize="small" />}
              label={t("attendance.performance.totalAbsentDays")}
              value={dept.totalAbsentDays}
              color={isDark ? "#f87171" : "#DC2626"}
              lightColor={isDark ? "rgba(220,38,38,0.15)" : "#FEE2E2"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
              icon={<Warning fontSize="small" />}
              label={t("attendance.performance.totalPenaltyPoints")}
              value={dept.totalPenaltyPoints.toFixed(1)}
              color={isDark ? "#f87171" : "#DC2626"}
              lightColor={isDark ? "rgba(220,38,38,0.15)" : "#FEE2E2"}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <KpiCard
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
                  bgcolor: isDark
                    ? `${getScoreColor(dept.averageScore, true)}22`
                    : `${getScoreColor(dept.averageScore, false)}15`,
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
            <TableContainer>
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
            </TableContainer>
          </SectionCard>
        </Grid>
      </Grid>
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
