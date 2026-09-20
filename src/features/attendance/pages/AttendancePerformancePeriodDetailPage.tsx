import ArrowBack from "@mui/icons-material/ArrowBack";
import Assessment from "@mui/icons-material/Assessment";
import CalendarMonth from "@mui/icons-material/CalendarMonth";
import CheckCircle from "@mui/icons-material/CheckCircle";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Grid,
  Typography,
  useTheme,
} from "@mui/material";
import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";
import {
  EmptyState,
  PageError,
  PageHeader,
  PageLoading,
  SectionCard,
  DetailRow,
} from "../../../components";
import { useEmployee } from "../../employee/hooks/useEmployee";
import { useAttendancePerformanceMonth } from "../hooks/useAttendancePerformance";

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

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function AttendancePerformancePeriodDetailPage() {
  const { t, language } = useTranslation();
  const { currentUser } = useAuthStore();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const { employeeId, year: yearParam, month: monthParam } = useParams<{
    employeeId: string;
    year: string;
    month: string;
  }>();

  const id = Number(employeeId);
  const year = Number(yearParam);
  const month = Number(monthParam);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.attendance.view,
  );

  const { data: empData, isLoading: empLoading } = useEmployee(id);
  const employee = empData?.data;

  const {
    data: performanceData,
    isLoading: perfLoading,
    isError: perfError,
  } = useAttendancePerformanceMonth(id, year, month);
  const performance = performanceData?.data;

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
      {
        label: t("attendance.performanceHistory.title"),
        to: employee
          ? `/attendance/performance/employee/${employee.id}/history`
          : undefined,
      },
      {
        label: performance
          ? `${getMonthName(performance.month, language)} ${performance.year}`
          : t("attendance.performancePeriodDetail.title"),
      },
    ],
    [t, employee, performance, language],
  );

  // ── Invalid params ────────────────────────────────────────
  if (!id || isNaN(id) || !year || isNaN(year) || !month || isNaN(month)) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
        <PageHeader
          title={t("attendance.performancePeriodDetail.title")}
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
          title={t("attendance.performancePeriodDetail.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageError message={t("attendance.performance.noPermission")} />
      </Box>
    );
  }

  // ── Loading state ───────────────────────────────────────────
  if (empLoading || perfLoading) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
        <PageHeader
          title={t("attendance.performancePeriodDetail.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageLoading message={t("attendance.performance.loadingPerformance")} />
      </Box>
    );
  }

  // ── Error state ─────────────────────────────────────────────
  if (perfError) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
        <PageHeader
          title={t("attendance.performancePeriodDetail.title")}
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
          title={t("attendance.performancePeriodDetail.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageError message={t("employee.loadError")} />
      </Box>
    );
  }

  // ── No data for period ──────────────────────────────────────
  if (!performance) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
        <PageHeader
          title={t("attendance.performancePeriodDetail.title")}
          breadcrumbs={breadcrumbs}
          actions={
            <Button
              variant="outlined"
              startIcon={<ArrowBack />}
              onClick={() =>
                navigate(
                  `/attendance/performance/employee/${employee.id}/history`,
                )
              }
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("attendance.performancePeriodDetail.backToHistory")}
            </Button>
          }
        />
        <EmptyState
          icon={<Assessment sx={{ fontSize: "3rem" }} />}
          title={t("attendance.performancePeriodDetail.noData")}
          description={t("attendance.performancePeriodDetail.noDataDescription")}
        />
      </Box>
    );
  }

  const periodLabel = `${getMonthName(performance.month, language)} ${performance.year}`;
  const totalLeaveDays =
    performance.annualLeaveDays +
    performance.sickLeaveDays +
    performance.unpaidLeaveDays;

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
          <Chip
            icon={<CalendarMonth sx={{ fontSize: "1rem" }} />}
            label={periodLabel}
            sx={{
              fontWeight: 600,
              bgcolor: isDark ? "rgba(99,102,241,0.15)" : "#EEF2FF",
              color: isDark ? "#818cf8" : "#4F46E5",
            }}
          />
        </Box>
      </SectionCard>

      {/* ═══ Page Header ═══ */}
      <PageHeader
        title={t("attendance.performancePeriodDetail.title")}
        subtitle={periodLabel}
        breadcrumbs={breadcrumbs}
        actions={
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={() =>
              navigate(
                `/attendance/performance/employee/${employee.id}/history`,
              )
            }
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("attendance.performancePeriodDetail.backToHistory")}
          </Button>
        }
      />

      {/* ═══ Performance Score Overview ═══ */}
      <SectionCard sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 3,
            flexWrap: "wrap",
          }}
        >
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: isDark
                ? `${getScoreColor(performance.attendanceScore, true)}22`
                : `${getScoreColor(performance.attendanceScore, false)}15`,
              flexShrink: 0,
            }}
          >
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                color: getScoreColor(performance.attendanceScore, isDark),
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {performance.attendanceScore}
            </Typography>
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.25 }}>
              {t("attendance.performancePeriodDetail.performanceSummary")}
            </Typography>
            <Chip
              label={getScoreLabel(performance.attendanceScore, t)}
              size="small"
              sx={{
                fontWeight: 600,
                bgcolor: isDark
                  ? `${getScoreColor(performance.attendanceScore, true)}22`
                  : `${getScoreColor(performance.attendanceScore, false)}15`,
                color: getScoreColor(performance.attendanceScore, isDark),
              }}
            />
          </Box>
          <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="h5" sx={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                {performance.presentDays}
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                {t("attendance.performancePeriodDetail.presentDays")}
              </Typography>
            </Box>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="h5" sx={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                {performance.totalPenaltyPoints.toFixed(1)}
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                {t("attendance.performancePeriodDetail.penaltyPoints")}
              </Typography>
            </Box>
          </Box>
        </Box>
      </SectionCard>

      {/* ═══ Attendance + Leave ═══ */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={t("attendance.performancePeriodDetail.attendanceSummary")}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performancePeriodDetail.presentDays")}
                  value={
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <CheckCircle sx={{ fontSize: "1rem", color: isDark ? "#4ade80" : "#16A34A" }} />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {performance.presentDays}
                      </Typography>
                    </Box>
                  }
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performancePeriodDetail.absentDays")}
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
                  label={t("attendance.performancePeriodDetail.partialAttendance")}
                  value={performance.partialAttendanceDays}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performancePeriodDetail.earlyLeaveDays")}
                  value={performance.earlyLeaveDays}
                />
              </Grid>
            </Grid>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={t("attendance.performancePeriodDetail.leaveSummary")}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performancePeriodDetail.annualLeaveDays")}
                  value={performance.annualLeaveDays}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performancePeriodDetail.sickLeaveDays")}
                  value={performance.sickLeaveDays}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performancePeriodDetail.unpaidLeaveDays")}
                  value={performance.unpaidLeaveDays}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <DetailRow
                  label={t("attendance.performanceHistory.leaveDays")}
                  value={
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {totalLeaveDays}
                    </Typography>
                  }
                />
              </Grid>
            </Grid>
          </SectionCard>
        </Grid>
      </Grid>

      {/* ═══ Time & Punctuality + Exceptions ═══ */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={t("attendance.performancePeriodDetail.timeAndPunctuality")}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performancePeriodDetail.totalLateMinutes")}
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
                  label={t("attendance.performancePeriodDetail.totalLostTimeMinutes")}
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
                  label={t("attendance.performancePeriodDetail.totalEarlyLeaveMinutes")}
                  value={performance.totalEarlyLeaveMinutes}
                />
              </Grid>
            </Grid>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title={t("attendance.performancePeriodDetail.attendanceExceptions")}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performancePeriodDetail.missingCheckInCount")}
                  value={
                    <Typography
                      variant="body2"
                      color={performance.missingCheckInCount > 0 ? "error.main" : undefined}
                      sx={{ fontWeight: performance.missingCheckInCount > 0 ? 600 : 400 }}
                    >
                      {performance.missingCheckInCount}
                    </Typography>
                  }
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performancePeriodDetail.missingCheckOutCount")}
                  value={
                    <Typography
                      variant="body2"
                      color={performance.missingCheckOutCount > 0 ? "error.main" : undefined}
                      sx={{ fontWeight: performance.missingCheckOutCount > 0 ? 600 : 400 }}
                    >
                      {performance.missingCheckOutCount}
                    </Typography>
                  }
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <DetailRow
                  label={t("attendance.performancePeriodDetail.penaltyPoints")}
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
            </Grid>
          </SectionCard>
        </Grid>
      </Grid>

      {/* ═══ Record Information ═══ */}
      <SectionCard
        title={t("attendance.performancePeriodDetail.recordInfo")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 6, sm: 4 }}>
            <DetailRow
              label={t("attendance.performancePeriodDetail.createdOn")}
              value={
                <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                  {new Date(performance.createdOn).toLocaleDateString(
                    language === "ar" ? "ar-SA" : "en-US",
                  )}
                </Typography>
              }
            />
          </Grid>
          {performance.notes && (
            <Grid size={{ xs: 12 }}>
              <DetailRow
                label={t("attendance.performancePeriodDetail.notes")}
                value={performance.notes}
              />
            </Grid>
          )}
        </Grid>
      </SectionCard>
    </Box>
  );
}
