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
import { alpha, lighten } from "@mui/material/styles";
import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";
import { AccessDenied, EmptyState, PageError, PageHeader, PageShell, PageLoading, SectionCard, DetailRow } from "../../../components";
import { useEmployee } from "../../employee/hooks/useEmployee";
import { getInitials } from "../../employee/utils/photoUtils";
import { useAttendancePerformanceMonth } from "../hooks/useAttendancePerformance";
import { getScoreColor } from "../utils/scoreColor";

const MONTH_KEYS = [
  "jan", "feb", "mar", "apr", "may", "jun",
  "jul", "aug", "sep", "oct", "nov", "dec",
] as const;

function getScoreLabel(score: number, t: (key: string) => string): string {
  if (score >= 90) return t("attendance.performance.excellentCount");
  if (score >= 75) return t("attendance.performance.goodCount");
  if (score >= 60) return t("attendance.performance.averageCount");
  return t("attendance.performance.weakCount");
}

export function AttendancePerformancePeriodDetailPage() {
  const { t, language } = useTranslation();
  const { currentUser } = useAuthStore();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isRtl = theme.direction === "rtl";
  const accent = (main: string) => (isDark ? lighten(main, 0.3) : main);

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
    permissions.attendancePerformance.view,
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
          ? `${t(`attendance.months.${MONTH_KEYS[performance.month - 1]}`)} ${performance.year}`
          : t("attendance.performancePeriodDetail.title"),
      },
    ],
    [t, employee, performance],
  );

  // ── Invalid params ────────────────────────────────────────
  if (!id || isNaN(id) || !year || isNaN(year) || !month || isNaN(month)) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performancePeriodDetail.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageError message={t("attendance.performanceHistory.invalidEmployee")} />
      </PageShell>
    );
  }

  // ── Permission gate ─────────────────────────────────────────
  if (!canView) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performancePeriodDetail.title")}
          breadcrumbs={breadcrumbs}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  // ── Loading state ───────────────────────────────────────────
  if (empLoading || perfLoading) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performancePeriodDetail.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageLoading message={t("attendance.performance.loadingPerformance")} />
      </PageShell>
    );
  }

  // ── Error state ─────────────────────────────────────────────
  if (perfError) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performancePeriodDetail.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageError message={t("attendance.performance.loadError")} />
      </PageShell>
    );
  }

  // ── Employee not found ──────────────────────────────────────
  if (!employee) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performancePeriodDetail.title")}
          breadcrumbs={breadcrumbs}
        />
        <PageError message={t("employee.loadError")} />
      </PageShell>
    );
  }

  // ── No data for period ──────────────────────────────────────
  if (!performance) {
    return (
      <PageShell width="full" padding="page">
        <PageHeader
          title={t("attendance.performancePeriodDetail.title")}
          breadcrumbs={breadcrumbs}
          actions={
            <Button
              variant="outlined"
              startIcon={
                <ArrowBack sx={{ transform: isRtl ? "scaleX(-1)" : "none" }} />
              }
              onClick={() =>
                navigate(
                  `/attendance/performance/employee/${employee.id}/history`,
                )
              }
              sx={{ color: "text.secondary" }}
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
      </PageShell>
    );
  }

  const periodLabel = `${t(`attendance.months.${MONTH_KEYS[performance.month - 1]}`)} ${performance.year}`;
  const totalLeaveDays =
    performance.annualLeaveDays +
    performance.sickLeaveDays +
    performance.unpaidLeaveDays;

  return (
    <PageShell width="full" padding="page">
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
              bgcolor: isDark
                ? alpha(theme.palette.primary.main, 0.15)
                : theme.palette.primary.light,
              color: accent(theme.palette.primary.main),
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
            startIcon={
              <ArrowBack sx={{ transform: isRtl ? "scaleX(-1)" : "none" }} />
            }
            onClick={() =>
              navigate(
                `/attendance/performance/employee/${employee.id}/history`,
              )
            }
            sx={{ color: "text.secondary" }}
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
              bgcolor: alpha(
                getScoreColor(performance.attendanceScore, isDark),
                isDark ? 0.13 : 0.08,
              ),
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
                bgcolor: alpha(
                  getScoreColor(performance.attendanceScore, isDark),
                  isDark ? 0.13 : 0.08,
                ),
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
                      <CheckCircle sx={{ fontSize: "1rem", color: accent(theme.palette.success.main) }} />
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
                    language === "ar" ? "ar-SA-u-nu-latn" : "en-US",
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
    </PageShell>
  );
}
