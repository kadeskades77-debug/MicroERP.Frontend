import AccessTime from "@mui/icons-material/AccessTime";
import Assessment from "@mui/icons-material/Assessment";
import Business from "@mui/icons-material/Business";
import Cancel from "@mui/icons-material/Cancel";
import CheckCircle from "@mui/icons-material/CheckCircle";
import Description from "@mui/icons-material/Description";
import EmojiEvents from "@mui/icons-material/EmojiEvents";
import EventBusy from "@mui/icons-material/EventBusy";
import EventNote from "@mui/icons-material/EventNote";
import ExpandMore from "@mui/icons-material/ExpandMore";
import GroupWork from "@mui/icons-material/GroupWork";
import Pending from "@mui/icons-material/Pending";
import People from "@mui/icons-material/People";
import Star from "@mui/icons-material/Star";
import TrendingUp from "@mui/icons-material/TrendingUp";
import Warning from "@mui/icons-material/Warning";
import Work from "@mui/icons-material/Work";
import {
  Alert,
  Box,
  Button,
  Grid,
  LinearProgress,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha, darken, lighten } from "@mui/material/styles";
import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";

import { formatDate, useTranslation } from "../../../app/i18n";
import { semantic, typeScale } from "../../../app/theme/tokens";
import { useAuthStore } from "../../auth/store/authStore";
import {
  PageHeader,
  PageShell,
  SectionCard,
  StatusBadge,
  TableRegion,
} from "../../../components";
import { getEventDisplay } from "../../audit/utils/getEventDisplay";
import { useDashboardData } from "../hooks";
import { formatPercent, formatScore } from "../utils/format";
import {
  getPeriodStatusKey,
  getPeriodStatusVariant,
} from "../../payroll/utils/payrollUtils";
import {
  AttendanceTrendChart,
  DashboardKpiCard,
  DepartmentDistributionChart,
  PayrollTrendChart,
  WorkforceOverviewChart,
} from "../components";
import {
  formatRecruitmentDate,
  formatRecruitmentDateTime,
  formatRecruitmentNumber,
} from "../../recruitment/utils/format";
import { getLocalizedName } from "../../employee/types/employee.types";

function TrendBar({
  value,
  color,
}: {
  value: number;
  color: string;
}) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1, width: "100%" }}>
      <Box sx={{ flexGrow: 1 }}>
        <LinearProgress
          variant="determinate"
          value={value}
          sx={{
            height: 6,
            borderRadius: 3,
            backgroundColor: "action.hover",
            "& .MuiLinearProgress-bar": {
              borderRadius: 3,
              backgroundColor: color,
            },
          }}
        />
      </Box>
      <Typography variant="caption" sx={{ minWidth: 32, textAlign: "end" }}>
        {formatPercent(value)}
      </Typography>
    </Box>
  );
}

export function DashboardPage() {
  const { t, language } = useTranslation();
  const { currentUser } = useAuthStore();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [showAllDepartments, setShowAllDepartments] = useState(false);

  type AccentSemanticKey = "info" | "warning" | "success";
  const accent = (main: string, semanticKey?: AccentSemanticKey) => {
    if (isDark) return lighten(main, 0.4);
    // LM-13: light-mode badge icons sit on a 10% tint of the same hue over the
    // white card. info/warning/success mains fall below the 3:1 non-text
    // minimum there, so they render with their deep statusOnSoft tone instead.
    // Transformed variants (e.g. darken(info, .15)) can't be detected by
    // identity, so callers may pass the semantic hint explicitly.
    const key =
      semanticKey ??
      (main === theme.palette.info.main
        ? "info"
        : main === theme.palette.warning.main
          ? "warning"
          : main === theme.palette.success.main
            ? "success"
            : undefined);
    const tone = key ? semantic.statusOnSoft.light[key] : undefined;
    return tone ?? main;
  };
  const accentTint = (main: string) => alpha(main, isDark ? 0.3 : 0.1);
  const kpiAccent = (main: string, semanticKey?: AccentSemanticKey) => ({
    color: accent(main, semanticKey),
    lightColor: accentTint(main),
  });

  const {
    permissions: dashboardPermissions,
    workforce,
    workforceHistory,
    attendance,
    evaluation,
    leave,
    payroll,
    recruitment,
    tickets,
    documents,
    activity,
  } = useDashboardData();

  const canViewEmployees = dashboardPermissions.employees;
  const canViewAttendance = dashboardPermissions.attendance;
  const canViewEvaluation = dashboardPermissions.evaluation;
  const canViewLeave = dashboardPermissions.leave;
  const canViewPayroll = dashboardPermissions.payroll;
  const canViewAudit = dashboardPermissions.audit;
  const canViewDocuments = dashboardPermissions.documents;
  const canViewRecruitment = dashboardPermissions.recruitment;
  const canViewTickets = dashboardPermissions.tickets;

  const hasAnyDashboardAccess =
    canViewEmployees ||
    canViewAttendance ||
    canViewEvaluation ||
    canViewLeave ||
    canViewPayroll ||
    canViewAudit ||
    canViewDocuments ||
    canViewRecruitment ||
    canViewTickets;

  const empLoading = workforce.isLoading;
  const empError = workforce.isError;

  const dash = attendance.today.data;
  const dashLoading = attendance.today.isLoading;
  const dashError = attendance.today.isError;

  const trend = attendance.trend.data;
  const trendLoading = attendance.trend.isLoading;
  const trendError = attendance.trend.isError;

  const departments = attendance.departments.data;
  const deptLoading = attendance.departments.isLoading;
  const deptError = attendance.departments.isError;

  const topEmployees = attendance.topPerformance.data;
  const topLoading = attendance.topPerformance.isLoading;
  const topError = attendance.topPerformance.isError;

  const lowEmployees = attendance.lowPerformance.data;
  const lowLoading = attendance.lowPerformance.isLoading;
  const lowError = attendance.lowPerformance.isError;

  const evalStats = evaluation.statistics.data;
  const evalStatsLoading = evaluation.statistics.isLoading;
  const evalStatsError = evaluation.statistics.isError;

  const evalPeriodLoading = evaluation.period.isLoading;
  const evalPeriodError = evaluation.period.isError;
  const evalPeriodMissing = evaluation.period.isEmpty;

  const topRanking = evaluation.topRanking.data;
  const topRankLoading = evaluation.topRanking.isLoading;
  const topRankError = evaluation.topRanking.isError;

  const lowRanking = evaluation.lowRanking.data;
  const lowRankLoading = evaluation.lowRanking.isLoading;
  const lowRankError = evaluation.lowRanking.isError;

  const leaveSummary = leave.summary.data;
  const leaveSummaryLoading = leave.summary.isLoading;
  const leaveSummaryError = leave.summary.isError;

  const leaveBalance = leave.balanceSummary.data;
  const leaveBalanceLoading = leave.balanceSummary.isLoading;
  const leaveBalanceError = leave.balanceSummary.isError;

  const periods = payroll.periods.data;
  const periodsLoading = payroll.periods.isLoading;
  const periodsError = payroll.periods.isError;
  const selectedPeriod = payroll.selectedPeriod;

  const payrollPeriodScope = selectedPeriod
    ? new Date(selectedPeriod.year, selectedPeriod.month - 1, 1).toLocaleDateString(
        language === "ar" ? "ar-EG-u-nu-latn" : "en-GB",
        { month: "long", year: "numeric" },
      )
    : null;
  const selectedPeriodStatusKey = selectedPeriod
    ? getPeriodStatusKey(selectedPeriod.status)
    : undefined;

  const payrollStats = payroll.statistics.data;
  const payrollStatsLoading = payroll.statistics.isLoading;
  const payrollStatsError = payroll.statistics.isError;

  // Never present statistics as the selected period's data when the
  // response payload belongs to a different period.
  const payrollStatsMismatch =
    payrollStats !== null &&
    selectedPeriod !== null &&
    payrollStats.payrollPeriodId !== selectedPeriod.id;

  const payrollTrend = payroll.trend.data;
  const payrollTrendLoading = payroll.trend.isLoading;
  const payrollTrendError = payroll.trend.isError;

  const payrollTrendCard = (
    <SectionCard titleComponent="h3"
      title={t("dashboard.payroll.trendTitle")}
      noPadding
      sx={{ mb: 3 }}
    >
      {payrollTrendLoading ? (
        <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
          <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
        </Box>
      ) : payrollTrendError ? (
        <Alert
          severity="error"
          sx={{ m: 3 }}
          action={
            <Button
              size="small"
              onClick={() => void payroll.trend.refetch?.()}
            >
              {t("common.retry")}
            </Button>
          }
        >
          {t("dashboard.payroll.loadError")}
        </Alert>
      ) : (
        <Box sx={{ p: 3 }}>
          <PayrollTrendChart
            data={payrollTrend}
            emptyMessage={t("dashboard.payroll.noRecordsForYear", {
              year: String(selectedPeriod?.year ?? new Date().getFullYear()),
            })}
          />
        </Box>
      )}
    </SectionCard>
  );

  const auditLogs = activity.data;
  const auditLoading = activity.isLoading;
  const auditError = activity.isError;

  const docsDash = documents.data;
  const docsDashLoading = documents.isLoading;
  const docsDashError = documents.isError;

  const anySectionError =
    empError ||
    dashError ||
    trendError ||
    deptError ||
    topError ||
    lowError ||
    evalStatsError ||
    evalPeriodError ||
    topRankError ||
    lowRankError ||
    leaveSummaryError ||
    leaveBalanceError ||
    periodsError ||
    payrollStatsError ||
    payrollTrendError ||
    docsDashError ||
    auditError ||
    tickets.isError ||
    recruitment.dashboard.isError;

  const retryAction = (refetch?: () => void) =>
    refetch ? (
      <Button size="small" onClick={() => void refetch()}>
        {t("common.retry")}
      </Button>
    ) : undefined;

  const visibleDepartments = showAllDepartments ? departments : departments.slice(0, 5);

  const attentionLoading =
    (canViewAttendance && (dashLoading || lowLoading)) ||
    (canViewDocuments && docsDashLoading) ||
    (canViewEvaluation && lowRankLoading) ||
    (canViewTickets && tickets.isLoading);

  const attentionItems: {
    key: string;
    severity: "error" | "warning" | "info";
    label: string;
    count: number;
    to?: string;
  }[] = [];

  const attentionFailures: { key: string; message: string }[] = [];

  const pushFailure = (key: string, message: string) => {
    if (!attentionFailures.some((failure) => failure.message === message)) {
      attentionFailures.push({ key, message });
    }
  };

  if (canViewDocuments) {
    if (docsDashError) {
      pushFailure("documents", t("dashboard.documents.loadError"));
    } else if (
      !docsDashLoading &&
      docsDash &&
      docsDash.expiredDocuments + docsDash.expiringSoonDocuments > 0
    ) {
      attentionItems.push({
        key: "documents",
        severity: docsDash.expiredDocuments > 0 ? "error" : "warning",
        label: t("dashboard.attention.documents"),
        count: docsDash.expiredDocuments + docsDash.expiringSoonDocuments,
        to: canViewEmployees ? "/employees" : undefined,
      });
    }
  }

  if (canViewAttendance) {
    if (dashError) {
      pushFailure("absentToday", t("dashboard.attendance.loadError"));
    } else if (!dashLoading && dash && dash.absentEmployees > 0) {
      attentionItems.push({
        key: "absentToday",
        severity: "warning",
        label: t("dashboard.attention.absentToday"),
        count: dash.absentEmployees,
        to: "/attendance/records",
      });
    }

    if (lowError) {
      pushFailure("lowAttendance", t("dashboard.attendance.loadError"));
    } else if (!lowLoading && lowEmployees.length > 0) {
      attentionItems.push({
        key: "lowAttendance",
        severity: "error",
        label: t("dashboard.attention.lowAttendance"),
        count: lowEmployees.length,
        to: "/attendance/performance",
      });
    }
  }

  if (canViewEvaluation) {
    if (lowRankError) {
      pushFailure("lowEvaluation", t("dashboard.evaluation.loadError"));
    } else if (!lowRankLoading && lowRanking.length > 0) {
      attentionItems.push({
        key: "lowEvaluation",
        severity: "warning",
        label: t("dashboard.attention.lowEvaluation"),
        count: lowRanking.length,
        to: "/employee-evaluations",
      });
    }
  }

  if (canViewTickets) {
    if (tickets.isError) {
      pushFailure("pendingTickets", t("ticket.loadError"));
    } else if (
      !tickets.isLoading &&
      tickets.data !== null &&
      tickets.data > 0
    ) {
      attentionItems.push({
        key: "pendingTickets",
        severity: "warning",
        label: t("dashboard.attention.pendingTickets"),
        count: tickets.data,
        to: "/tickets",
      });
    }
  }

  const attentionIcons: Record<string, React.ReactNode> = {
    pendingTickets: <Pending fontSize="small" />,
    documents: <Description fontSize="small" />,
    absentToday: <EventBusy fontSize="small" />,
    lowAttendance: <Warning fontSize="small" />,
    lowEvaluation: <Star fontSize="small" />,
  };

  const attentionColors: Record<string, string> = {
    error: accent(theme.palette.error.main),
    warning: accent(theme.palette.warning.main),
    info: accent(theme.palette.info.main),
  };

  return (
    <PageShell width="full">
      <PageHeader
        title={t("dashboard.title")}
        subtitle={t("dashboard.welcomeBack", {
          name: currentUser?.fullName ?? "",
        })}
      />

      {!hasAnyDashboardAccess && (
        <Alert severity="info">{t("dashboard.noModules")}</Alert>
      )}

      {hasAnyDashboardAccess && (
        <>
      {/* KPI Section */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 600, fontSize: typeScale.section.fontSize }}>
            {t("dashboard.kpi.title")}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t("dashboard.kpi.subtitle")}
          </Typography>
        </Box>

        <Grid container spacing={{ xs: 1.5, sm: 2 }}>
          {canViewEmployees && (
            <>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <DashboardKpiCard
                  isLoading={empLoading}
                  isError={empError}
                  errorMessage={t("dashboard.kpi.loadError")}
                  onRetry={() => void workforce.refetch?.()}
                  icon={<People fontSize="small" />}
                  label={t("dashboard.kpi.totalEmployees")}
                  value={workforce.isEmpty ? null : workforce.summary.total}
                  {...kpiAccent(theme.palette.primary.main)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <DashboardKpiCard
                  isLoading={empLoading}
                  isError={empError}
                  errorMessage={t("dashboard.kpi.loadError")}
                  errorVariant="silent"
                  icon={<Business fontSize="small" />}
                  label={t("navigation.departments")}
                  value={
                    workforce.isEmpty
                      ? null
                      : workforce.summary.byDepartment.length
                  }
                  {...kpiAccent(theme.palette.info.main)}
                />
              </Grid>
            </>
          )}

          {canViewLeave && (
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <DashboardKpiCard
                isLoading={leaveSummaryLoading}
                isError={leaveSummaryError}
                errorMessage={t("dashboard.leave.loadError")}
                onRetry={() => void leave.summary.refetch?.()}
                icon={<Pending fontSize="small" />}
                label={t("dashboard.leave.pending")}
                value={leaveSummary?.pending ?? null}
                subtitle={
                  leaveSummary
                    ? leaveSummary.pending === 1
                      ? t("dashboard.leave.pendingExplanationOne", {
                          count: String(leaveSummary.pending),
                        })
                      : t("dashboard.leave.pendingExplanationOther", {
                          count: String(leaveSummary.pending),
                        })
                    : null
                }
                subtitleWrap
                {...kpiAccent(theme.palette.warning.main)}
              />
            </Grid>
          )}

          {canViewAttendance && (
            <>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <DashboardKpiCard
                  isLoading={dashLoading}
                  isError={dashError}
                  errorMessage={t("dashboard.attendance.loadError")}
                  onRetry={() => void attendance.today.refetch?.()}
                  icon={<AccessTime fontSize="small" />}
                  label={t("dashboard.attendance.onLeave")}
                  value={dash ? dash.onLeaveEmployees : null}
                  {...kpiAccent(theme.palette.secondary.main)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <DashboardKpiCard
                  isLoading={dashLoading}
                  isError={dashError}
                  errorMessage={t("dashboard.attendance.loadError")}
                  errorVariant="silent"
                  icon={<TrendingUp fontSize="small" />}
                  label={t("dashboard.attendance.attendanceRate")}
                  value={dash ? formatPercent(dash.attendanceRate) : null}
                  {...kpiAccent(theme.palette.success.main)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <DashboardKpiCard
                  isLoading={dashLoading}
                  isError={dashError}
                  errorMessage={t("dashboard.attendance.loadError")}
                  errorVariant="silent"
                  icon={<CheckCircle fontSize="small" />}
                  label={t("dashboard.attendance.present")}
                  value={dash?.presentEmployees ?? null}
                  {...kpiAccent(theme.palette.info.main)}
                />
              </Grid>
            </>
          )}

          {canViewPayroll && (
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <DashboardKpiCard
                isLoading={periodsLoading || payrollStatsLoading}
                isError={
                  periodsError ||
                  payrollStatsMismatch ||
                  (payrollStatsError && !periodsLoading && periods.length > 0)
                }
                errorMessage={
                  payrollStatsMismatch
                    ? t("payroll.periodMismatch")
                    : t("dashboard.payroll.loadError")
                }
                errorSeverity={payrollStatsMismatch ? "warning" : "error"}
                onRetry={() => {
                  void payroll.periods.refetch?.();
                  if (periods.length > 0) {
                    void payroll.statistics.refetch?.();
                  }
                }}
                icon={<Assessment fontSize="small" />}
                label={t("dashboard.payroll.totalNetSalary")}
                subtitle={
                  payrollPeriodScope ??
                  (!periodsLoading &&
                  !periodsError &&
                  periods.length === 0
                    ? t("dashboard.payroll.noPeriods")
                    : null)
                }
                value={
                  payrollStats && !payrollStatsMismatch
                    ? formatRecruitmentNumber(
                        payrollStats.totalNetSalary,
                        language,
                      )
                    : null
                }
                {...kpiAccent(theme.palette.primary.dark)}
              />
            </Grid>
          )}

          {canViewDocuments && (
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <DashboardKpiCard
                isLoading={docsDashLoading}
                isError={docsDashError}
                errorMessage={t("dashboard.documents.loadError")}
                onRetry={() => void documents.refetch?.()}
                icon={<AccessTime fontSize="small" />}
                label={t("dashboard.documents.expiringSoon")}
                value={docsDash?.expiringSoonDocuments ?? null}
                subtitle={
                  docsDash?.expiringSoonDocuments === 0
                    ? t("dashboard.documents.expiringSoonNone")
                    : null
                }
                subtitleWrap
                {...kpiAccent(
                  docsDash?.expiringSoonDocuments === 0
                    ? theme.palette.success.main
                    : theme.palette.error.main,
                )}
              />
            </Grid>
          )}
        </Grid>
      </Box>

      {/* Workforce + Department Distribution Section */}
      {canViewEmployees && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 600, fontSize: typeScale.section.fontSize, mb: 2 }}>
            {t("navigation.employees")}
          </Typography>

          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, xl: 7 }}>
              <SectionCard titleComponent="h3" noPadding>
                {workforceHistory.isLoading ? (
                  <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                    <Skeleton
                      variant="rectangular"
                      height={386}
                      sx={{ borderRadius: 2 }}
                    />
                  </Box>
                ) : workforceHistory.isError ? (
                  <Alert
                    severity="error"
                    sx={{ m: 3 }}
                    action={retryAction(workforceHistory.refetch)}
                  >
                    {t("dashboard.kpi.loadError")}
                  </Alert>
                ) : workforceHistory.isEmpty ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">{t("dashboard.workforce.noData")}</Alert>
                  </Box>
                ) : (
                  <Box sx={{ p: 3 }}>
                    <WorkforceOverviewChart
                      data={workforceHistory.data}
                      totalEmployees={
                        empLoading || empError || workforce.isEmpty
                          ? null
                          : workforce.summary.total
                      }
                      subtitle={t("dashboard.kpi.totalEmployees")}
                    />
                  </Box>
                )}
              </SectionCard>
            </Grid>

            <Grid size={{ xs: 12, xl: 5 }}>
              <SectionCard
                titleComponent="h3"
                title={t("dashboard.workforce.departmentDistribution")}
                noPadding
              >
                {workforce.isLoading ? (
                  <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                    {/* D-4: structural skeleton mirroring the loaded layout
                        (pie circle + legend grid) instead of one flat rect —
                        avoids the empty-band-to-chart reflow at the same
                        breakpoints the chart uses. */}
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 3,
                        flexDirection: { xs: "column", sm: "row" },
                      }}
                    >
                      <Skeleton
                        variant="circular"
                        sx={{
                          width: { xs: 180, sm: 200 },
                          height: { xs: 180, sm: 200 },
                          flexShrink: 0,
                        }}
                      />
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: {
                            xs: "repeat(auto-fill, minmax(140px, 1fr))",
                            sm: "repeat(auto-fill, minmax(160px, 1fr))",
                          },
                          gap: 1,
                          flex: 1,
                          minWidth: 0,
                          width: "100%",
                        }}
                      >
                        {Array.from({ length: 6 }).map((_, index) => (
                          <Skeleton
                            key={index}
                            variant="rectangular"
                            height={28}
                            sx={{ borderRadius: 1 }}
                          />
                        ))}
                      </Box>
                    </Box>
                  </Box>
                ) : workforce.isError ? (
                  <Alert
                    severity="error"
                    sx={{ m: 3 }}
                    action={retryAction(workforce.refetch)}
                  >
                    {t("dashboard.kpi.loadError")}
                  </Alert>
                ) : workforce.summary.byDepartment.length === 0 ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">{t("dashboard.workforce.noData")}</Alert>
                  </Box>
                ) : (
                  <Box sx={{ p: 3 }}>
                    <DepartmentDistributionChart
                      items={workforce.summary.byDepartment.map((dept) => ({
                        name: getLocalizedName(
                          {
                            nameAr: dept.departmentNameAr,
                            nameEn: dept.departmentName,
                          },
                          language,
                        ),
                        value: dept.count,
                      }))}
                      centerLabel={t("navigation.employees")}
                    />
                  </Box>
                )}
              </SectionCard>
            </Grid>
          </Grid>

          <SectionCard titleComponent="h3" title={t("dashboard.overview")}>
            {workforce.isLoading ? (
              <Box role="status" aria-label={t("common.loading")}>
                {[1, 2, 3].map((i) => (
                  <Skeleton
                    key={i}
                    variant="text"
                    height={28}
                    sx={{ mb: 1 }}
                  />
                ))}
              </Box>
            ) : workforce.isError ? (
              <Alert severity="error" action={retryAction(workforce.refetch)}>
                {t("dashboard.kpi.loadError")}
              </Alert>
            ) : workforce.isEmpty ? (
              <Alert severity="info">{t("common.noData")}</Alert>
            ) : (
              <Box
                sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}
              >
                {[
                  {
                    key: "active",
                    value: workforce.summary.active,
                    icon: <CheckCircle fontSize="small" />,
                    color: "success.main",
                    label: t("employee.statusActive"),
                  },
                  {
                    key: "inactive",
                    value: workforce.summary.inactive,
                    icon: <Cancel fontSize="small" />,
                    color: "text.secondary",
                    label: t("employee.statusDeactivated"),
                  },
                ].map((item) => (
                  <Box
                    key={item.key}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                      minWidth: 120,
                    }}
                  >
                    <Box sx={{ color: item.color }}>{item.icon}</Box>
                    <Box>
                      <Typography
                        variant="h5"
                        component="div"
                        sx={{ fontWeight: 700, lineHeight: 1.2 }}
                      >
                        {item.value}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.label}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </SectionCard>
        </Box>
      )}

      {/* Attention / Important Items Section */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 600, fontSize: typeScale.section.fontSize }}>
            {t("dashboard.attention.sectionTitle")}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t("dashboard.attention.subtitle")}
          </Typography>
        </Box>

        <SectionCard titleComponent="h3" noPadding>
          {attentionLoading ? (
            <Box
              sx={{ p: 3 }}
              role="status"
              aria-label={t("common.loading")}
            >
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
                {[1, 2, 3].map((i) => (
                  <Skeleton
                    key={i}
                    variant="rectangular"
                    height={64}
                    sx={{ borderRadius: 2, flex: "1 1 240px" }}
                  />
                ))}
              </Box>
            </Box>
          ) : (
            <Box sx={{ p: 3 }}>
              {attentionFailures.map((failure) => (
                <Alert key={failure.key} severity="error" sx={{ mb: 1.5 }}>
                  {failure.message}
                </Alert>
              ))}
              {attentionItems.length > 0 && (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
                  {attentionItems.map((item) => {
                const color = attentionColors[item.severity];

                const content = (
                  <>
                    <Box
                      sx={{
                        color,
                        display: "flex",
                        alignItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      {attentionIcons[item.key]}
                    </Box>
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {item.label}
                      </Typography>
                      {item.to && (
                        <Typography
                          variant="caption"
                          sx={{
                            // 0.5 (not accent()'s 0.4) so the caption clears
                            // 4.5:1 on the action.hover chip in dark (#4.96:1).
                            color: isDark
                              ? lighten(theme.palette.primary.main, 0.5)
                              : theme.palette.primary.main,
                            fontWeight: 600,
                          }}
                        >
                          {t("dashboard.attention.open")}
                        </Typography>
                      )}
                    </Box>
                    <Typography
                      variant="h6"
                      component="span"
                      sx={{ fontWeight: 700, flexShrink: 0 }}
                    >
                      {item.count}
                    </Typography>
                  </>
                );

                const itemSx = {
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  px: 1.5,
                  py: 1,
                  borderRadius: 2,
                  border: 1,
                  borderColor: "divider",
                  bgcolor: item.to ? "action.hover" : "transparent",
                  flex: { xs: "1 1 100%", sm: "1 1 240px" },
                  textDecoration: "none",
                  color: "inherit",
                  ...(item.to
                    ? {
                        transition:
                          "border-color 0.15s, transform 0.15s",
                        "&:hover": {
                          borderColor: color,
                          transform: "translateY(-1px)",
                        },
                        "&:focus-visible": {
                          borderColor: color,
                          outline: "none",
                          boxShadow: `0 0 0 2px ${color}`,
                        },
                      }
                    : null),
                } as const;

                return item.to ? (
                  <Box
                    key={item.key}
                    component={RouterLink}
                    to={item.to}
                    sx={itemSx}
                  >
                    {content}
                  </Box>
                ) : (
                  <Box key={item.key} sx={itemSx}>
                    {content}
                  </Box>
                );
              })}
                </Box>
              )}
              {attentionItems.length === 0 &&
                attentionFailures.length === 0 &&
                !anySectionError && (
                  <Alert severity="success">
                    {t("dashboard.attention.empty")}
                  </Alert>
                )}
            </Box>
          )}
        </SectionCard>
      </Box>

      {/* Attendance Section */}
      {canViewAttendance && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 600, fontSize: typeScale.section.fontSize, mb: 2 }}>
            {t("dashboard.attendance.sectionTitle")}
          </Typography>

          {/* Row 1: Today + Trend */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            {/* Today's Attendance */}
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard titleComponent="h3"
                title={t("dashboard.attendance.todaySummary")}
                noPadding
              >
                {dashLoading ? (
                  <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : dashError ? (
                  <Alert
                    severity="error"
                    sx={{ m: 3 }}
                    action={retryAction(attendance.today.refetch)}
                  >
                    {t("dashboard.attendance.loadError")}
                  </Alert>
                ) : !dash ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.attendance.noTodayData")}
                    </Alert>
                  </Box>
                ) : (
                  <Box sx={{ p: 3 }}>
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                      {[
                        { key: "present", value: dash.presentEmployees, icon: <CheckCircle fontSize="small" />, color: "success.main" },
                        { key: "absent", value: dash.absentEmployees, icon: <Warning fontSize="small" />, color: "error.main" },
                        { key: "onLeave", value: dash.onLeaveEmployees, icon: <AccessTime fontSize="small" />, color: "info.main" },
                        { key: "late", value: dash.lateEmployees, icon: <AccessTime fontSize="small" />, color: "warning.main" },
                        { key: "partialAttendance", value: dash.partialAttendanceEmployees, icon: <GroupWork fontSize="small" />, color: "warning.main" },
                        { key: "weekend", value: dash.weekendEmployees, icon: <Business fontSize="small" />, color: "text.secondary" },
                        { key: "holiday", value: dash.holidayEmployees, icon: <Business fontSize="small" />, color: "text.secondary" },
                      ].map((item) => (
                        <Box
                          key={item.key}
                          sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 120 }}
                        >
                          <Box sx={{ color: item.color }}>{item.icon}</Box>
                          <Box>
                            <Typography variant="h5" component="div" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                              {item.value}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {t(`dashboard.attendance.${item.key}`)}
                            </Typography>
                          </Box>
                        </Box>
                      ))}
                    </Box>
                    <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: "divider" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <TrendingUp fontSize="small" color="primary" />
                        <Typography variant="body2" color="text.secondary">
                          {t("dashboard.attendance.attendanceRate")}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {formatPercent(dash.attendanceRate)}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                )}
              </SectionCard>
            </Grid>

            {/* Attendance Trend */}
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard titleComponent="h3"
                title={t("dashboard.attendance.trend")}
                noPadding
              >
                {trendLoading ? (
                  <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                    <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
                  </Box>
                ) : trendError ? (
                  <Alert
                    severity="error"
                    sx={{ m: 3 }}
                    action={retryAction(attendance.trend.refetch)}
                  >
                    {t("dashboard.attendance.loadError")}
                  </Alert>
                ) : trend.length === 0 ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.attendance.noTrendData")}
                    </Alert>
                  </Box>
                ) : (
                  <Box sx={{ p: 3 }}>
                    <AttendanceTrendChart
                      data={trend}
                      totalEmployees={dash?.totalEmployees ?? null}
                    />
                  </Box>
                )}
              </SectionCard>
            </Grid>
          </Grid>

          {/* Row 2: Department Attendance */}
          <SectionCard titleComponent="h3"
            title={t("dashboard.attendance.departmentAttendance")}
            noPadding
            sx={{ mb: 3 }}
          >
            {deptLoading ? (
              <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                ))}
              </Box>
            ) : deptError ? (
              <Alert
                severity="error"
                sx={{ m: 3 }}
                action={retryAction(attendance.departments.refetch)}
              >
                {t("dashboard.attendance.loadError")}
              </Alert>
            ) : departments.length === 0 ? (
              <Box sx={{ p: 3 }}>
                <Alert severity="info">
                  {t("dashboard.attendance.noDepartmentData")}
                </Alert>
              </Box>
            ) : (
              <>
                <TableRegion label={t("dashboard.attendance.departmentAttendance")}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{t("dashboard.attendance.department")}</TableCell>
                        <TableCell align="right">{t("dashboard.attendance.totalEmployees")}</TableCell>
                        <TableCell align="right">{t("dashboard.attendance.present")}</TableCell>
                        <TableCell align="right">{t("dashboard.attendance.absent")}</TableCell>
                        <TableCell align="right">{t("dashboard.attendance.onLeave")}</TableCell>
                        <TableCell align="right">{t("dashboard.attendance.late")}</TableCell>
                        <TableCell align="right">{t("dashboard.attendance.attendanceRate")}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {visibleDepartments.map((dept) => (
                        <TableRow key={dept.departmentId}>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {getLocalizedName(
                                {
                                  nameAr: dept.departmentNameAr,
                                  nameEn: dept.departmentNameEn,
                                  text: dept.departmentName,
                                },
                                language,
                              )}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">{dept.totalEmployees}</TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" color="success.main" sx={{ fontWeight: 500 }}>
                              {dept.presentEmployees}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" color="error.main" sx={{ fontWeight: 500 }}>
                              {dept.absentEmployees}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">{dept.onLeaveEmployees}</TableCell>
                          <TableCell align="right">{dept.lateEmployees}</TableCell>
                          <TableCell align="right" sx={{ minWidth: 140 }}>
                            <TrendBar
                              value={dept.attendanceRate}
                              color={
                                dept.attendanceRate >= 80
                                  ? "success.main"
                                  : dept.attendanceRate >= 60
                                    ? "warning.main"
                                    : "error.main"
                              }
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableRegion>
                {departments.length > 5 && (
                  <Box sx={{ p: 2, display: "flex", justifyContent: "center" }}>
                    <Button
                      size="small"
                      onClick={() => setShowAllDepartments((prev) => !prev)}
                      endIcon={
                        <ExpandMore
                          sx={{
                            transform: showAllDepartments ? "rotate(180deg)" : "none",
                            transition: "transform 0.2s",
                          }}
                        />
                      }
                    >
                      {showAllDepartments
                        ? t("common.collapse")
                        : t("dashboard.attendance.showMore", { count: String(departments.length - 5) })}
                    </Button>
                  </Box>
                )}
              </>
            )}
          </SectionCard>

          {/* Row 3: Top + Low Performance */}
          <Grid container spacing={3}>
            {/* Top Performance */}
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard titleComponent="h3"
                title={t("dashboard.attendance.topPerformance")}
                noPadding
              >
                {topLoading ? (
                  <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : topError ? (
                  <Alert
                    severity="error"
                    sx={{ m: 3 }}
                    action={retryAction(attendance.topPerformance.refetch)}
                  >
                    {t("dashboard.attendance.loadError")}
                  </Alert>
                ) : topEmployees.length === 0 ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.attendance.noPerformanceData")}
                    </Alert>
                  </Box>
                ) : (
                  <TableRegion label={t("dashboard.attendance.topPerformance")}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>{t("navigation.employees")}</TableCell>
                          <TableCell>{t("dashboard.attendance.department")}</TableCell>
                          <TableCell align="right">{t("dashboard.attendance.score")}</TableCell>
                          <TableCell align="right">{t("dashboard.attendance.attendanceRate")}</TableCell>
                          <TableCell align="right">{t("dashboard.attendance.punctualityRate")}</TableCell>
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
                                {getLocalizedName(
                                  {
                                    nameAr: emp.departmentNameAr,
                                    nameEn: emp.departmentNameEn,
                                    text: emp.departmentName,
                                  },
                                  language,
                                )}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {emp.attendanceScore}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              {formatPercent(emp.attendanceRate)}
                            </TableCell>
                            <TableCell align="right">
                              {formatPercent(emp.punctualityRate)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableRegion>
                )}
              </SectionCard>
            </Grid>

            {/* Low Performance */}
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard titleComponent="h3"
                title={t("dashboard.attendance.lowPerformance")}
                noPadding
              >
                {lowLoading ? (
                  <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : lowError ? (
                  <Alert
                    severity="error"
                    sx={{ m: 3 }}
                    action={retryAction(attendance.lowPerformance.refetch)}
                  >
                    {t("dashboard.attendance.loadError")}
                  </Alert>
                ) : lowEmployees.length === 0 ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.attendance.noPerformanceData")}
                    </Alert>
                  </Box>
                ) : (
                  <TableRegion label={t("dashboard.attendance.lowPerformance")}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>{t("navigation.employees")}</TableCell>
                          <TableCell>{t("dashboard.attendance.department")}</TableCell>
                          <TableCell align="right">{t("dashboard.attendance.score")}</TableCell>
                          <TableCell align="right">{t("dashboard.attendance.attendanceRate")}</TableCell>
                          <TableCell align="right">{t("dashboard.attendance.punctualityRate")}</TableCell>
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
                                {getLocalizedName(
                                  {
                                    nameAr: emp.departmentNameAr,
                                    nameEn: emp.departmentNameEn,
                                    text: emp.departmentName,
                                  },
                                  language,
                                )}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" sx={{ fontWeight: 600, color: "error.main" }}>
                                {emp.attendanceScore}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              {formatPercent(emp.attendanceRate)}
                            </TableCell>
                            <TableCell align="right">
                              {formatPercent(emp.punctualityRate)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableRegion>
                )}
              </SectionCard>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Employee Evaluation Section */}
      {canViewEvaluation && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 600, fontSize: typeScale.section.fontSize, mb: 2 }}>
            {t("dashboard.evaluation.sectionTitle")}
          </Typography>

          {/* Row 1: Statistics */}
          <SectionCard titleComponent="h3"
            title={t("dashboard.evaluation.statisticsTitle")}
            noPadding
            sx={{ mb: 3 }}
          >
            {evalPeriodLoading ? (
              <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                ))}
              </Box>
            ) : evalPeriodError ? (
              <Alert
                severity="error"
                sx={{ m: 3 }}
                action={retryAction(evaluation.period.refetch)}
              >
                {t("dashboard.evaluation.loadError")}
              </Alert>
            ) : evalPeriodMissing ? (
              <Box sx={{ p: 3 }}>
                <Alert severity="info">
                  {t("dashboard.evaluation.noData")}
                </Alert>
              </Box>
            ) : evalStatsLoading ? (
              <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                ))}
              </Box>
            ) : evalStatsError ? (
              <Alert
                severity="error"
                sx={{ m: 3 }}
                action={retryAction(evaluation.statistics.refetch)}
              >
                {t("dashboard.evaluation.loadError")}
              </Alert>
            ) : !evalStats ? (
              <Box sx={{ p: 3 }}>
                <Alert severity="info">
                  {t("dashboard.evaluation.noData")}
                </Alert>
              </Box>
            ) : (
              <Box sx={{ p: 3 }}>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 3 }}>
                  {[
                    { key: "totalEmployees", value: evalStats.totalEmployees, icon: <People fontSize="small" />, color: "primary.main" },
                    { key: "evaluatedEmployees", value: evalStats.evaluatedEmployees, icon: <CheckCircle fontSize="small" />, color: "success.main" },
                    { key: "averageScore", value: formatScore(evalStats.averageScore), icon: <Assessment fontSize="small" />, color: "info.main" },
                    { key: "highestScore", value: formatScore(evalStats.highestScore), icon: <Star fontSize="small" />, color: "warning.main" },
                    { key: "lowestScore", value: formatScore(evalStats.lowestScore), icon: <Warning fontSize="small" />, color: "error.main" },
                  ].map((item) => (
                    <Box
                      key={item.key}
                      sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 120 }}
                    >
                      <Box sx={{ color: item.color }}>{item.icon}</Box>
                      <Box>
                        <Typography variant="h5" component="div" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                          {item.value}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {t(`dashboard.evaluation.${item.key}`)}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>

                <Box sx={{ pt: 2, borderTop: 1, borderColor: "divider" }}>
                  <Typography variant="subtitle2" component="div" sx={{ mb: 1.5, fontWeight: 600 }}>
                    {t("dashboard.evaluation.ratingDistribution")}
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                    {[
                      { key: "excellent", value: evalStats.excellentEmployees, color: accent(theme.palette.success.main) },
                      { key: "veryGood", value: evalStats.veryGoodEmployees, color: accent(theme.palette.info.main) },
                      { key: "good", value: evalStats.goodEmployees, color: accent(theme.palette.primary.main) },
                      { key: "acceptable", value: evalStats.acceptableEmployees, color: accent(theme.palette.warning.main) },
                      { key: "poor", value: evalStats.poorEmployees, color: accent(theme.palette.error.main) },
                    ].map((item) => (
                      <Box
                        key={item.key}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          px: 1.5,
                          py: 0.5,
                          borderRadius: 1,
                          bgcolor: "action.hover",
                        }}
                      >
                        <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: item.color }} />
                        <Typography variant="body2" color="text.secondary">
                          {t(`dashboard.evaluation.${item.key}`)}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {item.value}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Box>
            )}
          </SectionCard>

          {/* Row 2: Top + Low Ranking */}
          <Grid container spacing={3}>
            {/* Top Ranking */}
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard titleComponent="h3"
                title={t("dashboard.evaluation.topRanking")}
                noPadding
              >
                {evalPeriodLoading ? (
                  <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : evalPeriodError ? (
                  <Alert
                    severity="error"
                    sx={{ m: 3 }}
                    action={retryAction(evaluation.period.refetch)}
                  >
                    {t("dashboard.evaluation.loadError")}
                  </Alert>
                ) : evalPeriodMissing ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.evaluation.noData")}
                    </Alert>
                  </Box>
                ) : topRankLoading ? (
                  <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : topRankError ? (
                  <Alert
                    severity="error"
                    sx={{ m: 3 }}
                    action={retryAction(evaluation.topRanking.refetch)}
                  >
                    {t("dashboard.evaluation.loadError")}
                  </Alert>
                ) : topRanking.length === 0 ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.evaluation.noData")}
                    </Alert>
                  </Box>
                ) : (
                  <TableRegion label={t("dashboard.evaluation.topRanking")}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>{t("dashboard.evaluation.rank")}</TableCell>
                          <TableCell>{t("dashboard.evaluation.employee")}</TableCell>
                          <TableCell>{t("dashboard.evaluation.department")}</TableCell>
                          <TableCell align="right">{t("dashboard.evaluation.score")}</TableCell>
                          <TableCell align="right">{t("dashboard.evaluation.rating")}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {topRanking.map((emp) => (
                          <TableRow key={emp.employeeId}>
                            <TableCell>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <EmojiEvents fontSize="small" sx={{ color: "warning.main" }} />
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                  #{emp.rank}
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {emp.employeeName}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" color="text.secondary">
                                {getLocalizedName(
                                  {
                                    nameAr: emp.departmentNameAr,
                                    nameEn: emp.departmentNameEn,
                                    text: emp.departmentName,
                                  },
                                  language,
                                )}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {formatScore(emp.totalScore)}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              {(() => {
                                const rateColors: Record<number, string> = {
                                  0: accent(theme.palette.error.main),
                                  1: accent(theme.palette.warning.main),
                                  2: accent(theme.palette.info.main),
                                  3: accent(theme.palette.primary.main),
                                  4: accent(theme.palette.success.main),
                                };
                                const rateLabels: Record<number, string> = {
                                  0: t("dashboard.evaluation.poor"),
                                  1: t("dashboard.evaluation.acceptable"),
                                  2: t("dashboard.evaluation.good"),
                                  3: t("dashboard.evaluation.veryGood"),
                                  4: t("dashboard.evaluation.excellent"),
                                };
                                return (
                                  <Typography
                                    variant="body2"
                                    sx={{ fontWeight: 500, color: rateColors[emp.finalRate] ?? "text.primary" }}
                                  >
                                    {rateLabels[emp.finalRate] ?? emp.finalRate}
                                  </Typography>
                                );
                              })()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableRegion>
                )}
              </SectionCard>
            </Grid>

            {/* Low Ranking */}
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard titleComponent="h3"
                title={t("dashboard.evaluation.lowRanking")}
                noPadding
              >
                {evalPeriodLoading ? (
                  <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : evalPeriodError ? (
                  <Alert
                    severity="error"
                    sx={{ m: 3 }}
                    action={retryAction(evaluation.period.refetch)}
                  >
                    {t("dashboard.evaluation.loadError")}
                  </Alert>
                ) : evalPeriodMissing ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.evaluation.noData")}
                    </Alert>
                  </Box>
                ) : lowRankLoading ? (
                  <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : lowRankError ? (
                  <Alert
                    severity="error"
                    sx={{ m: 3 }}
                    action={retryAction(evaluation.lowRanking.refetch)}
                  >
                    {t("dashboard.evaluation.loadError")}
                  </Alert>
                ) : lowRanking.length === 0 ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.evaluation.noData")}
                    </Alert>
                  </Box>
                ) : (
                  <TableRegion label={t("dashboard.evaluation.lowRanking")}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>{t("dashboard.evaluation.rank")}</TableCell>
                          <TableCell>{t("dashboard.evaluation.employee")}</TableCell>
                          <TableCell>{t("dashboard.evaluation.department")}</TableCell>
                          <TableCell align="right">{t("dashboard.evaluation.score")}</TableCell>
                          <TableCell align="right">{t("dashboard.evaluation.rating")}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {lowRanking.map((emp) => (
                          <TableRow key={emp.employeeId}>
                            <TableCell>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Warning fontSize="small" sx={{ color: "error.main" }} />
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                  #{emp.rank}
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {emp.employeeName}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" color="text.secondary">
                                {getLocalizedName(
                                  {
                                    nameAr: emp.departmentNameAr,
                                    nameEn: emp.departmentNameEn,
                                    text: emp.departmentName,
                                  },
                                  language,
                                )}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" sx={{ fontWeight: 600, color: "error.main" }}>
                                {formatScore(emp.totalScore)}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              {(() => {
                                const rateColors: Record<number, string> = {
                                  0: accent(theme.palette.error.main),
                                  1: accent(theme.palette.warning.main),
                                  2: accent(theme.palette.info.main),
                                  3: accent(theme.palette.primary.main),
                                  4: accent(theme.palette.success.main),
                                };
                                const rateLabels: Record<number, string> = {
                                  0: t("dashboard.evaluation.poor"),
                                  1: t("dashboard.evaluation.acceptable"),
                                  2: t("dashboard.evaluation.good"),
                                  3: t("dashboard.evaluation.veryGood"),
                                  4: t("dashboard.evaluation.excellent"),
                                };
                                return (
                                  <Typography
                                    variant="body2"
                                    sx={{ fontWeight: 500, color: rateColors[emp.finalRate] ?? "text.primary" }}
                                  >
                                    {rateLabels[emp.finalRate] ?? emp.finalRate}
                                  </Typography>
                                );
                              })()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableRegion>
                )}
              </SectionCard>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Leave Section */}
      {canViewLeave && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 600, fontSize: typeScale.section.fontSize, mb: 2 }}>
            {t("dashboard.leave.sectionTitle")}
          </Typography>

          {/* Row 1: Leave Summary + Balance */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            {/* Leave Summary */}
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard titleComponent="h3"
                title={t("dashboard.leave.leaveSummary")}
                noPadding
              >
                {leaveSummaryLoading ? (
                  <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : leaveSummaryError ? (
                  <Alert
                    severity="error"
                    sx={{ m: 3 }}
                    action={retryAction(leave.summary.refetch)}
                  >
                    {t("dashboard.leave.loadError")}
                  </Alert>
                ) : !leaveSummary ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.leave.noData")}
                    </Alert>
                  </Box>
                ) : (
                  <Box sx={{ p: 3 }}>
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 3 }}>
                      {[
                        { key: "totalRequests", value: leaveSummary.totalRequests, icon: <GroupWork fontSize="small" />, color: "primary.main" },
                        { key: "pending", value: leaveSummary.pending, icon: <Pending fontSize="small" />, color: "warning.main" },
                        { key: "approved", value: leaveSummary.approved, icon: <CheckCircle fontSize="small" />, color: "success.main" },
                        { key: "rejected", value: leaveSummary.rejected, icon: <Cancel fontSize="small" />, color: "error.main" },
                        { key: "cancelled", value: leaveSummary.cancelled, icon: <EventBusy fontSize="small" />, color: "text.secondary" },
                      ].map((item) => (
                        <Box
                          key={item.key}
                          sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 100 }}
                        >
                          <Box sx={{ color: item.color }}>{item.icon}</Box>
                          <Box>
                            <Typography variant="h5" component="div" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                              {item.value}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {t(`dashboard.leave.${item.key}`)}
                            </Typography>
                          </Box>
                        </Box>
                      ))}
                    </Box>

                    <Box sx={{ pt: 2, borderTop: 1, borderColor: "divider" }}>
                      <Typography variant="subtitle2" component="div" sx={{ mb: 1.5, fontWeight: 600 }}>
                        {t("dashboard.leave.daysByType")}
                      </Typography>
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                        {[
                          { key: "annualDays", value: leaveSummary.annualDays, color: accent(theme.palette.info.main) },
                          { key: "sickDays", value: leaveSummary.sickDays, color: accent(theme.palette.warning.main) },
                          { key: "emergencyDays", value: leaveSummary.emergencyDays, color: accent(theme.palette.error.main) },
                          { key: "unpaidDays", value: leaveSummary.unpaidDays, color: accent(theme.palette.text.secondary) },
                        ].map((item) => (
                          <Box
                            key={item.key}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                              px: 1.5,
                              py: 0.5,
                              borderRadius: 1,
                              bgcolor: "action.hover",
                            }}
                          >
                            <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: item.color }} />
                            <Typography variant="body2" color="text.secondary">
                              {t(`dashboard.leave.${item.key}`)}
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {item.value}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  </Box>
                )}
              </SectionCard>
            </Grid>

            {/* Balance Overview */}
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard titleComponent="h3"
                title={t("dashboard.leave.balanceOverview")}
                noPadding
              >
                {leaveBalanceLoading ? (
                  <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : leaveBalanceError ? (
                  <Alert
                    severity="error"
                    sx={{ m: 3 }}
                    action={retryAction(leave.balanceSummary.refetch)}
                  >
                    {t("dashboard.leave.loadError")}
                  </Alert>
                ) : !leaveBalance ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.leave.noData")}
                    </Alert>
                  </Box>
                ) : (
                  <Box sx={{ p: 3 }}>
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 3 }}>
                      {[
                        { key: "totalEmployees", value: leaveBalance.totalEmployees, icon: <People fontSize="small" />, color: "primary.main" },
                        { key: "totalBalanceDays", value: leaveBalance.totalBalanceDays, icon: <Assessment fontSize="small" />, color: "info.main" },
                        { key: "usedDays", value: leaveBalance.usedDays, icon: <EventBusy fontSize="small" />, color: "warning.main" },
                        { key: "remainingDays", value: leaveBalance.remainingDays, icon: <CheckCircle fontSize="small" />, color: "success.main" },
                      ].map((item) => (
                        <Box
                          key={item.key}
                          sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 100 }}
                        >
                          <Box sx={{ color: item.color }}>{item.icon}</Box>
                          <Box>
                            <Typography variant="h5" component="div" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                              {item.value}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {t(`dashboard.leave.${item.key}`)}
                            </Typography>
                          </Box>
                        </Box>
                      ))}
                    </Box>

                    <Box sx={{ pt: 2, borderTop: 1, borderColor: "divider" }}>
                      <Typography variant="subtitle2" component="div" sx={{ mb: 1.5, fontWeight: 600 }}>
                        {t("dashboard.leave.usageRate")}
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        {leaveBalance.totalBalanceDays > 0 ? (
                          <>
                            <Box sx={{ flexGrow: 1 }}>
                              <LinearProgress
                                variant="determinate"
                                value={
                                  (leaveBalance.usedDays /
                                    leaveBalance.totalBalanceDays) *
                                  100
                                }
                                sx={{
                                  height: 8,
                                  borderRadius: 4,
                                  backgroundColor: "action.hover",
                                  "& .MuiLinearProgress-bar": {
                                    borderRadius: 4,
                                    backgroundColor:
                                      (leaveBalance.usedDays /
                                        leaveBalance.totalBalanceDays) *
                                        100 >=
                                      80
                                        ? "error.main"
                                        : (leaveBalance.usedDays /
                                            leaveBalance.totalBalanceDays) *
                                            100 >=
                                            50
                                          ? "warning.main"
                                          : "success.main",
                                  },
                                }}
                              />
                            </Box>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 600, minWidth: 40, textAlign: "end" }}
                            >
                              {formatPercent(
                                (leaveBalance.usedDays /
                                  leaveBalance.totalBalanceDays) *
                                  100,
                              )}
                            </Typography>
                          </>
                        ) : (
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, color: "text.secondary" }}
                          >
                            {"\u2014"}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </Box>
                )}
              </SectionCard>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Payroll Section */}
      {canViewPayroll && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 600, fontSize: typeScale.section.fontSize, mb: 2 }}>
            {t("dashboard.payroll.sectionTitle")}
          </Typography>

          {periodsLoading ? (
            <Box sx={{ mb: 3 }} role="status" aria-label={t("common.loading")}>
              <Skeleton variant="text" height={32} width={200} sx={{ mb: 1 }} />
              <Grid container spacing={3}>
                {[1, 2, 3].map((i) => (
                  <Grid key={i} size={{ xs: 12, md: 4 }}>
                    <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 3 }} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          ) : periodsError ? (
            <>
              <SectionCard titleComponent="h3" title={t("dashboard.payroll.summaryTitle")}>
                <Alert
                  severity="error"
                  action={retryAction(payroll.periods.refetch)}
                >
                  {t("dashboard.payroll.loadError")}
                </Alert>
              </SectionCard>
              {payrollTrendCard}
            </>
          ) : periods.length === 0 ? (
            <>
              <SectionCard titleComponent="h3" title={t("dashboard.payroll.summaryTitle")}>
                <Alert severity="info">
                  {t("dashboard.payroll.noPeriods")}
                </Alert>
              </SectionCard>
              {payrollTrendCard}
            </>
          ) : (
            <>
              {/* Period indicator */}
              {selectedPeriod && (
                <Box
                  sx={{
                    mb: 2,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    flexWrap: "wrap",
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {t("dashboard.payroll.period")}:
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {payrollPeriodScope}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatDate(selectedPeriod.startDate)} –{" "}
                    {formatDate(selectedPeriod.endDate)}
                  </Typography>
                  {selectedPeriodStatusKey ? (
                    <StatusBadge
                      label={t(selectedPeriodStatusKey)}
                      variant={getPeriodStatusVariant(selectedPeriod.status)}
                    />
                  ) : null}
                </Box>
              )}

              {/* Row 1: Statistics */}
              <SectionCard titleComponent="h3"
                title={t("dashboard.payroll.statisticsTitle")}
                noPadding
                sx={{ mb: 3 }}
              >
                {payrollStatsLoading ? (
                  <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : payrollStatsError ? (
                  <Alert
                    severity="error"
                    sx={{ m: 3 }}
                    action={retryAction(payroll.statistics.refetch)}
                  >
                    {t("dashboard.payroll.loadError")}
                  </Alert>
                ) : payrollStatsMismatch ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="warning">
                      {t("payroll.periodMismatch")}
                    </Alert>
                  </Box>
                ) : !payrollStats ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.payroll.noData")}
                    </Alert>
                  </Box>
                ) : payrollStats.employeesCount === 0 ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">{t("payroll.noPayrolls")}</Alert>
                  </Box>
                ) : (
                  <Box sx={{ p: 3 }}>
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 3 }}>
                      {[
                        { key: "employeesCount", value: formatRecruitmentNumber(payrollStats.employeesCount, language), icon: <People fontSize="small" />, color: "primary.main" },
                        { key: "totalNetSalary", value: formatRecruitmentNumber(payrollStats.totalNetSalary, language), icon: <TrendingUp fontSize="small" />, color: "success.main" },
                        { key: "totalGrossSalary", value: formatRecruitmentNumber(payrollStats.totalGrossSalary, language), icon: <Assessment fontSize="small" />, color: "info.main" },
                        { key: "totalDeductions", value: formatRecruitmentNumber(payrollStats.totalDeductions, language), icon: <Warning fontSize="small" />, color: "error.main" },
                        { key: "averageNetSalary", value: formatRecruitmentNumber(payrollStats.averageNetSalary, language), icon: <Star fontSize="small" />, color: "warning.main" },
                      ].map((item) => (
                        <Box
                          key={item.key}
                          sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 120 }}
                        >
                          <Box sx={{ color: item.color }}>{item.icon}</Box>
                          <Box>
                            <Typography variant="h5" component="div" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                              {item.value}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {t(`dashboard.payroll.${item.key}`)}
                            </Typography>
                          </Box>
                        </Box>
                      ))}
                    </Box>

                    <Box sx={{ pt: 2, borderTop: 1, borderColor: "divider" }}>
                      <Typography variant="subtitle2" component="div" sx={{ mb: 1.5, fontWeight: 600 }}>
                        {t("dashboard.payroll.statusDistribution")}
                      </Typography>
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                        {[
                          { key: "draft", value: payrollStats.draftEmployeesCount, color: accent(theme.palette.text.secondary) },
                          { key: "calculated", value: payrollStats.calculatedEmployeesCount, color: accent(theme.palette.info.main) },
                          { key: "approved", value: payrollStats.approvedEmployeesCount, color: accent(theme.palette.warning.main) },
                          { key: "paid", value: payrollStats.paidEmployeesCount, color: accent(theme.palette.success.main) },
                        ].map((item) => (
                          <Box
                            key={item.key}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                              px: 1.5,
                              py: 0.5,
                              borderRadius: 1,
                              bgcolor: "action.hover",
                            }}
                          >
                            <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: item.color }} />
                            <Typography variant="body2" color="text.secondary">
                              {t(`dashboard.payroll.${item.key}`)}
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {item.value}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  </Box>
                )}
              </SectionCard>

              {/* Row 2: Trend */}
              {payrollTrendCard}
            </>
          )}
        </Box>
      )}

      {/* Recruitment Section */}
      {canViewRecruitment && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 600, fontSize: typeScale.section.fontSize, mb: 2 }}>
            {t("navSections.recruitment")}
          </Typography>

          <Grid container spacing={{ xs: 1.5, sm: 2 }}>
            {[
              {
                key: "openVacancies",
                icon: <Work fontSize="small" />,
                label: t("recruitment.reports.kpiOpenVacancies"),
                ...kpiAccent(theme.palette.primary.main),
                value: (data: NonNullable<typeof recruitment.dashboard.data>) =>
                  formatRecruitmentNumber(data.openVacancies, language),
              },
              {
                key: "totalCandidates",
                icon: <Assessment fontSize="small" />,
                label: t("recruitment.reports.kpiTotalCandidates"),
                ...kpiAccent(theme.palette.info.main),
                value: (data: NonNullable<typeof recruitment.dashboard.data>) =>
                  formatRecruitmentNumber(data.totalCandidates, language),
              },
              {
                key: "totalApplications",
                icon: <Description fontSize="small" />,
                label: t("recruitment.reports.kpiTotalApplications"),
                ...kpiAccent(lighten(theme.palette.primary.main, 0.3)),
                value: (data: NonNullable<typeof recruitment.dashboard.data>) =>
                  formatRecruitmentNumber(data.totalApplications, language),
              },
              {
                key: "totalInterviews",
                icon: <EventNote fontSize="small" />,
                label: t("recruitment.reports.kpiTotalInterviews"),
                ...kpiAccent(theme.palette.secondary.main),
                value: (data: NonNullable<typeof recruitment.dashboard.data>) =>
                  formatRecruitmentNumber(data.totalInterviews, language),
              },
              {
                key: "pendingOffers",
                icon: <Pending fontSize="small" />,
                label: t("recruitment.reports.kpiPendingOffers"),
                ...kpiAccent(theme.palette.warning.main),
                value: (data: NonNullable<typeof recruitment.dashboard.data>) =>
                  formatRecruitmentNumber(data.pendingOffers, language),
              },
              {
                key: "totalHires",
                icon: <Work fontSize="small" />,
                label: t("recruitment.reports.kpiTotalHires"),
                ...kpiAccent(theme.palette.success.main),
                value: (data: NonNullable<typeof recruitment.dashboard.data>) =>
                  formatRecruitmentNumber(data.totalHires, language),
              },
              {
                key: "avgTimeToHire",
                icon: <AccessTime fontSize="small" />,
                label: t("recruitment.reports.kpiAvgTimeToHire"),
                ...kpiAccent(theme.palette.error.main),
                value: (data: NonNullable<typeof recruitment.dashboard.data>) =>
                  data.averageTimeToHireDays == null
                    ? "\u2014"
                    : `${formatRecruitmentNumber(data.averageTimeToHireDays, language)} ${t("recruitment.reports.days")}`,
              },
              {
                key: "conversionRate",
                icon: <TrendingUp fontSize="small" />,
                label: t("recruitment.reports.kpiConversionRate"),
                // Darkened info variant; hint "info" so light mode still maps
                // to the deep statusOnSoft.info tone (identity can't match).
                ...kpiAccent(darken(theme.palette.info.main, 0.15), "info"),
                value: (data: NonNullable<typeof recruitment.dashboard.data>) =>
                  formatPercent(data.applicationToHireConversionRate),
              },
            ].map((kpi, index) => (
              <Grid key={kpi.key} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <DashboardKpiCard
                  isLoading={recruitment.dashboard.isLoading}
                  isError={recruitment.dashboard.isError}
                  errorMessage={t("recruitment.reports.loadError")}
                  errorVariant={index === 0 ? "alert" : "silent"}
                  onRetry={
                    index === 0
                      ? () => void recruitment.dashboard.refetch?.()
                      : undefined
                  }
                  icon={kpi.icon}
                  label={kpi.label}
                  value={
                    recruitment.dashboard.data
                      ? kpi.value(recruitment.dashboard.data)
                      : null
                  }
                  color={kpi.color}
                  lightColor={kpi.lightColor}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Documents + Activity Section */}
      {(canViewDocuments || canViewAudit) && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 600, fontSize: typeScale.section.fontSize, mb: 2 }}>
            {t("dashboard.documentsActivity.sectionTitle")}
          </Typography>

          {/* Documents Widget */}
          {canViewDocuments && (
            <Box sx={{ mb: 3 }}>
              <SectionCard titleComponent="h3"
                title={t("dashboard.documents.title")}
                noPadding
                action={
                  canViewEmployees ? (
                    <Button
                      component={RouterLink}
                      to="/employees"
                      size="small"
                      variant="outlined"
                      aria-label={`${t("common.viewAll")} — ${t("dashboard.documents.title")}`}
                    >
                      {t("common.viewAll")}
                    </Button>
                  ) : undefined
                }
              >
                {docsDashLoading ? (
                  <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : docsDashError ? (
                  <Alert
                    severity="error"
                    sx={{ m: 3 }}
                    action={retryAction(documents.refetch)}
                  >
                    {t("dashboard.documents.loadError")}
                  </Alert>
                ) : !docsDash ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.documents.noData")}
                    </Alert>
                  </Box>
                ) : (
                  <Box sx={{ p: 3 }}>
                    {/* KPI Summary */}
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 3 }}>
                      {[
                        { key: "totalDocuments", value: docsDash.totalDocuments, icon: <Description fontSize="small" />, color: "primary.main" },
                        { key: "expired", value: docsDash.expiredDocuments, icon: <Warning fontSize="small" />, color: "error.main" },
                        { key: "expiringSoon", value: docsDash.expiringSoonDocuments, icon: <AccessTime fontSize="small" />, color: "warning.main" },
                        { key: "valid", value: docsDash.validDocuments, icon: <CheckCircle fontSize="small" />, color: "success.main" },
                        { key: "noExpiry", value: docsDash.noExpiryDocuments, icon: <Assessment fontSize="small" />, color: "info.main" },
                      ].map((item) => (
                        <Box
                          key={item.key}
                          sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 120 }}
                        >
                          <Box sx={{ color: item.color }}>{item.icon}</Box>
                          <Box>
                            <Typography variant="h5" component="div" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                              {item.value}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {t(`dashboard.documents.${item.key}`)}
                            </Typography>
                          </Box>
                        </Box>
                      ))}
                    </Box>

                    {/* Attention List */}
                    {docsDash.attentionList.length > 0 && (
                      <Box sx={{ pt: 2, borderTop: 1, borderColor: "divider" }}>
                        <Typography variant="subtitle2" component="div" sx={{ mb: 1.5, fontWeight: 600 }}>
                          {t("dashboard.documents.attention")}
                        </Typography>
                        <TableRegion label={t("dashboard.documents.attention")}>
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>{t("dashboard.documents.employee")}</TableCell>
                                <TableCell>{t("dashboard.documents.document")}</TableCell>
                                <TableCell align="right">{t("dashboard.documents.expiryDate")}</TableCell>
                                <TableCell align="right">{t("dashboard.documents.status")}</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {docsDash.attentionList.map((item) => (
                                <TableRow key={item.id}>
                                  <TableCell>
                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                      {item.employeeName}
                                    </Typography>
                                  </TableCell>
                                  <TableCell>
                                    <Typography variant="body2" color="text.secondary">
                                      {item.documentName}
                                    </Typography>
                                  </TableCell>
                                  <TableCell align="right">
                                    <Typography variant="body2" color="text.secondary">
                                      {formatRecruitmentDate(item.expiryDate, language)}
                                    </Typography>
                                  </TableCell>
                                  <TableCell align="right">
                                    <Typography
                                      variant="body2"
                                      sx={{
                                        fontWeight: 500,
                                        color:
                                          item.expirationStatus === "Expired"
                                            ? "error.main"
                                            : "warning.main",
                                      }}
                                    >
                                      {item.expirationStatus === "Expired"
                                        ? t("dashboard.documents.expiredStatus")
                                        : t("dashboard.documents.expiringSoonStatus")}
                                    </Typography>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableRegion>
                      </Box>
                    )}
                  </Box>
                )}
              </SectionCard>
            </Box>
          )}

          {/* Activity Widget */}
          {canViewAudit && (
            <SectionCard titleComponent="h3"
              title={t("dashboard.activity.sectionTitle")}
              noPadding
              action={
                <Button
                  component={RouterLink}
                  to="/admin/audit-logs"
                  size="small"
                  variant="outlined"
                  aria-label={`${t("common.viewAll")} — ${t("dashboard.activity.sectionTitle")}`}
                >
                  {t("common.viewAll")}
                </Button>
              }
            >
              {auditLoading ? (
                <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                  ))}
                </Box>
              ) : auditError ? (
                <Alert
                  severity="error"
                  sx={{ m: 3 }}
                  action={retryAction(activity.refetch)}
                >
                  {t("dashboard.activity.loadError")}
                </Alert>
              ) : auditLogs.length === 0 ? (
                <Box sx={{ p: 3 }}>
                  <Alert severity="info">
                    {t("dashboard.activity.noData")}
                  </Alert>
                </Box>
              ) : (
                <TableRegion label={t("dashboard.activity.sectionTitle")}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{t("dashboard.activity.action")}</TableCell>
                        <TableCell>{t("dashboard.activity.entity")}</TableCell>
                        <TableCell>{t("dashboard.activity.user")}</TableCell>
                        <TableCell align="right">{t("dashboard.activity.timestamp")}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {auditLogs.map((log) => (
                        <TableRow key={log.id}>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {getEventDisplay(log.action, log.entityName, t).title}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="text.secondary">
                              {log.entityName}
                              {log.entityId && (
                                <Typography variant="caption" color="text.secondary" sx={{ ms: 0.5 }}>
                                  #{log.entityId}
                                </Typography>
                              )}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="text.secondary">
                              {log.userName ?? "—"}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" color="text.secondary">
                              {formatRecruitmentDateTime(log.createdOn, language)}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableRegion>
              )}
            </SectionCard>
          )}
        </Box>
      )}
        </>
      )}
    </PageShell>
  );
}
