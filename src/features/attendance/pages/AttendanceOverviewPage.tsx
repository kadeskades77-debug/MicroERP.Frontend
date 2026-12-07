import AccessTime from "@mui/icons-material/AccessTime";
import Assessment from "@mui/icons-material/Assessment";
import BarChart from "@mui/icons-material/BarChart";
import Build from "@mui/icons-material/Build";
import CheckCircle from "@mui/icons-material/CheckCircle";
import EventNote from "@mui/icons-material/EventNote";
import Groups from "@mui/icons-material/Groups";
import ListAlt from "@mui/icons-material/ListAlt";
import Percent from "@mui/icons-material/Percent";
import PersonOff from "@mui/icons-material/PersonOff";
import Warning from "@mui/icons-material/Warning";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Grid,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha, lighten } from "@mui/material/styles";
import { useMemo } from "react";
import { Link as RouterLink } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { radius } from "../../../app/theme/tokens";
import {
  AccessDenied,
  PageError,
  PageHeader,
  PageLoading,
  PageShell,
  SectionCard,
  StatCard,
  TableRegion,
} from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { AttendanceTrendChart } from "../../dashboard/components";
import { formatPercent, formatScore } from "../../dashboard/utils/format";
import { getLocalizedName } from "../../employee/types/employee.types";
import { useAttendanceDashboard } from "../hooks/useAttendanceDashboard";
import { useAttendancePerformanceDashboard } from "../hooks/useAttendancePerformance";
import { useAttendanceTrend } from "../hooks/useAttendanceTrend";
import { useDepartmentAttendanceDashboard } from "../hooks/useDepartmentAttendanceDashboard";

function toLocalIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

interface AttentionItem {
  key: string;
  icon: React.ReactNode;
  label: string;
  count: number;
  color: string;
}

interface QuickLink {
  key: string;
  to: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}

function MonthSummarySection({ year, month }: { year: number; month: number }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const accent = (main: string) => (isDark ? lighten(main, 0.3) : main);
  const light = (main: string) => alpha(main, isDark ? 0.18 : 0.12);

  const { data, isLoading, isError } = useAttendancePerformanceDashboard(
    year,
    month,
  );
  const dash = data?.data;

  return (
    <SectionCard
      title={t("attendance.overview.monthSection")}
      subtitle={t("attendance.overview.monthDescription")}
      titleComponent="h2"
      sx={{ mb: 3 }}
    >
      {isLoading ? (
        <Grid container spacing={{ xs: 1.5, sm: 2 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }} key={i}>
              <Skeleton
                variant="rectangular"
                height={84}
                sx={{ borderRadius: `${radius.card}px` }}
              />
            </Grid>
          ))}
        </Grid>
      ) : isError || !dash ? (
        <Alert severity="error">{t("attendance.performance.loadError")}</Alert>
      ) : (
        <Grid container spacing={{ xs: 1.5, sm: 2 }}>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<CheckCircle fontSize="small" />}
              label={t("attendance.performance.evaluatedEmployees")}
              value={dash.evaluatedEmployees}
              color={accent(theme.palette.success.main)}
              lightColor={light(theme.palette.success.main)}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<Assessment fontSize="small" />}
              label={t("attendance.performance.averageScore")}
              value={formatScore(dash.averageScore)}
              color={accent(theme.palette.info.main)}
              lightColor={light(theme.palette.info.main)}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<Warning fontSize="small" />}
              label={t("attendance.performance.totalPenaltyPoints")}
              value={dash.totalPenaltyPoints.toFixed(1)}
              color={accent(theme.palette.error.main)}
              lightColor={light(theme.palette.error.main)}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<AccessTime fontSize="small" />}
              label={t("attendance.performance.totalLateMinutes")}
              value={dash.totalLateMinutes}
              color={theme.palette.warning.main}
              lightColor={light(theme.palette.warning.main)}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<PersonOff fontSize="small" />}
              label={t("attendance.performance.totalAbsentDays")}
              value={dash.totalAbsentDays}
              color={accent(theme.palette.error.main)}
              lightColor={light(theme.palette.error.main)}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
            <StatCard
              icon={<AccessTime fontSize="small" />}
              label={t("attendance.performance.totalLostTimeMinutes")}
              value={dash.totalLostTimeMinutes}
              color={accent(theme.palette.info.main)}
              lightColor={light(theme.palette.info.main)}
            />
          </Grid>
        </Grid>
      )}
    </SectionCard>
  );
}

export function AttendanceOverviewPage() {
  const { t, language } = useTranslation();
  const { currentUser } = useAuthStore();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.attendance.view,
  );
  const canViewCorrections = hasPermission(
    currentUser?.permissions,
    permissions.attendance.correctionView,
  );
  const canViewPerformance = hasPermission(
    currentUser?.permissions,
    permissions.attendancePerformance.view,
  );

  const accent = (main: string) => (isDark ? lighten(main, 0.3) : main);
  const light = (main: string) => alpha(main, isDark ? 0.18 : 0.12);

  const period = useMemo(() => {
    const now = new Date();
    const from = new Date(now);
    from.setDate(now.getDate() - 29);
    return {
      today: toLocalIso(now),
      trendFrom: toLocalIso(from),
      trendTo: toLocalIso(now),
      year: now.getFullYear(),
      month: now.getMonth() + 1,
    };
  }, []);

  const dashQuery = useAttendanceDashboard(period.today);
  const dash = dashQuery.data?.data;

  const trendQuery = useAttendanceTrend(period.trendFrom, period.trendTo);
  const trend = trendQuery.data?.data ?? [];

  const deptQuery = useDepartmentAttendanceDashboard(period.today);
  const departments = deptQuery.data?.data ?? [];

  const header = (
    <PageHeader
      title={t("attendance.listTitle")}
      subtitle={t("attendance.overviewSubtitle")}
      breadcrumbs={[
        { label: t("common.home"), to: "/" },
        { label: t("navigation.attendance") },
      ]}
      actions={
        <Button
          variant="outlined"
          component={RouterLink}
          to="/attendance/records"
          startIcon={<ListAlt fontSize="small" />}
        >
          {t("navigation.attendanceRecords")}
        </Button>
      }
    />
  );

  if (!canView) {
    return (
      <PageShell width="full" padding="page">
        {header}
        <AccessDenied />
      </PageShell>
    );
  }

  if (dashQuery.isLoading) {
    return (
      <PageShell width="full" padding="page">
        {header}
        <PageLoading message={t("common.loading")} />
      </PageShell>
    );
  }

  if (dashQuery.isError || !dash) {
    return (
      <PageShell width="full" padding="page">
        {header}
        <PageError
          message={getApiErrorMessage(
            dashQuery.error,
            t("attendance.loadError"),
          )}
        />
        <Box sx={{ mt: 2, textAlign: "center" }}>
          <Button variant="outlined" onClick={() => void dashQuery.refetch()}>
            {t("common.refresh")}
          </Button>
        </Box>
      </PageShell>
    );
  }

  const todayStats = [
    {
      key: "total",
      icon: <Groups fontSize="small" />,
      label: t("dashboard.attendance.totalEmployees"),
      value: dash.totalEmployees,
      color: accent(theme.palette.primary.main),
      lightColor: light(theme.palette.primary.main),
    },
    {
      key: "present",
      icon: <CheckCircle fontSize="small" />,
      label: t("dashboard.attendance.present"),
      value: dash.presentEmployees,
      color: accent(theme.palette.success.main),
      lightColor: light(theme.palette.success.main),
    },
    {
      key: "absent",
      icon: <PersonOff fontSize="small" />,
      label: t("dashboard.attendance.absent"),
      value: dash.absentEmployees,
      color: accent(theme.palette.error.main),
      lightColor: light(theme.palette.error.main),
    },
    {
      key: "onLeave",
      icon: <EventNote fontSize="small" />,
      label: t("dashboard.attendance.onLeave"),
      value: dash.onLeaveEmployees,
      color: accent(theme.palette.info.main),
      lightColor: light(theme.palette.info.main),
    },
    {
      key: "late",
      icon: <AccessTime fontSize="small" />,
      label: t("dashboard.attendance.late"),
      value: dash.lateEmployees,
      color: theme.palette.warning.main,
      lightColor: light(theme.palette.warning.main),
    },
    {
      key: "rate",
      icon: <Percent fontSize="small" />,
      label: t("dashboard.attendance.attendanceRate"),
      value: formatPercent(dash.attendanceRate),
      color: accent(theme.palette.primary.main),
      lightColor: light(theme.palette.primary.main),
    },
  ];

  const attentionItems: AttentionItem[] = [];
  if (dash.lateEmployees > 0) {
    attentionItems.push({
      key: "late",
      icon: <AccessTime fontSize="small" />,
      label: t("attendance.overview.attention.lateToday"),
      count: dash.lateEmployees,
      color: "warning.main",
    });
  }
  if (dash.missingCheckInEmployees > 0) {
    attentionItems.push({
      key: "missingCheckIn",
      icon: <EventNote fontSize="small" />,
      label: t("attendance.overview.attention.missingCheckInToday"),
      count: dash.missingCheckInEmployees,
      color: "error.main",
    });
  }
  if (dash.missingCheckOutEmployees > 0) {
    attentionItems.push({
      key: "missingCheckOut",
      icon: <EventNote fontSize="small" />,
      label: t("attendance.overview.attention.missingCheckOutToday"),
      count: dash.missingCheckOutEmployees,
      color: "error.main",
    });
  }
  if (dash.earlyLeaveEmployees > 0) {
    attentionItems.push({
      key: "earlyLeave",
      icon: <AccessTime fontSize="small" />,
      label: t("attendance.overview.attention.earlyLeaveToday"),
      count: dash.earlyLeaveEmployees,
      color: "warning.main",
    });
  }

  const quickLinks: QuickLink[] = [
    {
      key: "records",
      to: "/attendance/records",
      icon: <ListAlt fontSize="small" />,
      title: t("navigation.attendanceRecords"),
      description: t("attendance.listSubtitle"),
    },
  ];
  if (canViewCorrections) {
    quickLinks.push({
      key: "corrections",
      to: "/attendance/corrections",
      icon: <Build fontSize="small" />,
      title: t("attendance.correctionsTitle"),
      description: t("attendance.correctionsSubtitle"),
    });
  }
  if (canViewPerformance) {
    quickLinks.push({
      key: "performance",
      to: "/attendance/performance",
      icon: <Assessment fontSize="small" />,
      title: t("attendance.performanceTitle"),
      description: t("attendance.performanceDescription"),
    });
  }
  quickLinks.push({
    key: "reports",
    to: "/attendance/reports",
    icon: <BarChart fontSize="small" />,
    title: t("attendance.reports.title"),
    description: t("attendance.reports.workspaceDescription"),
  });

  const sortedDepartments = [...departments].sort(
    (a, b) => a.attendanceRate - b.attendanceRate,
  );

  return (
    <PageShell width="full" padding="page">
      {header}

      {/* Today snapshot */}
      <SectionCard
        title={t("dashboard.attendance.todaySummary")}
        titleComponent="h2"
        sx={{ mb: 3 }}
      >
        <Grid container spacing={{ xs: 1.5, sm: 2 }}>
          {todayStats.map((item) => (
            <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }} key={item.key}>
              <StatCard
                icon={item.icon}
                label={item.label}
                value={item.value}
                color={item.color}
                lightColor={item.lightColor}
              />
            </Grid>
          ))}
        </Grid>
      </SectionCard>

      {/* Month summary (requires attendance performance permission) */}
      {canViewPerformance && (
        <MonthSummarySection year={period.year} month={period.month} />
      )}

      {/* Trend */}
      <SectionCard
        title={t("dashboard.attendance.trend")}
        titleComponent="h2"
        noPadding
        sx={{ mb: 3 }}
      >
        {trendQuery.isLoading ? (
          <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
            <Skeleton
              variant="rectangular"
              height={300}
              sx={{ borderRadius: `${radius.card}px` }}
            />
          </Box>
        ) : trendQuery.isError ? (
          <Alert severity="error" sx={{ m: 3 }}>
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
              totalEmployees={dash.totalEmployees}
            />
          </Box>
        )}
      </SectionCard>

      {/* Departments */}
      <SectionCard
        title={t("dashboard.attendance.departmentAttendance")}
        titleComponent="h2"
        noPadding
        sx={{ mb: 3 }}
      >
        {deptQuery.isLoading ? (
          <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
            {[0, 1, 2].map((i) => (
              <Skeleton
                key={i}
                variant="text"
                height={28}
                sx={{ display: "block", mb: 1 }}
              />
            ))}
          </Box>
        ) : deptQuery.isError ? (
          <Alert severity="error" sx={{ m: 3 }}>
            {t("dashboard.attendance.loadError")}
          </Alert>
        ) : sortedDepartments.length === 0 ? (
          <Box sx={{ p: 3 }}>
            <Alert severity="info">
              {t("dashboard.attendance.noDepartmentData")}
            </Alert>
          </Box>
        ) : (
          <TableRegion label={t("dashboard.attendance.departmentAttendance")}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t("dashboard.attendance.department")}</TableCell>
                  <TableCell align="right">
                    {t("dashboard.attendance.totalEmployees")}
                  </TableCell>
                  <TableCell align="right">
                    {t("dashboard.attendance.present")}
                  </TableCell>
                  <TableCell align="right">
                    {t("dashboard.attendance.absent")}
                  </TableCell>
                  <TableCell align="right">
                    {t("dashboard.attendance.onLeave")}
                  </TableCell>
                  <TableCell align="right">
                    {t("dashboard.attendance.late")}
                  </TableCell>
                  <TableCell align="right">
                    {t("dashboard.attendance.attendanceRate")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedDepartments.map((dept) => (
                  <TableRow key={dept.departmentId}>
                    <TableCell>
                      <Typography variant="body2">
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
                      <Typography variant="body2" color="success.main">
                        {dept.presentEmployees}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="error.main">
                        {dept.absentEmployees}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">{dept.onLeaveEmployees}</TableCell>
                    <TableCell align="right">{dept.lateEmployees}</TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        color={
                          dept.attendanceRate >= 80
                            ? "success.main"
                            : dept.attendanceRate >= 60
                              ? "warning.main"
                              : "error.main"
                        }
                      >
                        {formatPercent(dept.attendanceRate)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </SectionCard>

      {/* Attention */}
      <SectionCard
        title={t("dashboard.attention.sectionTitle")}
        subtitle={t("dashboard.attention.subtitle")}
        titleComponent="h2"
        sx={{ mb: 3 }}
      >
        {attentionItems.length === 0 ? (
          <Alert severity="success">{t("dashboard.attention.empty")}</Alert>
        ) : (
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 1.5,
            }}
          >
            {attentionItems.map((item) => (
              <Box
                key={item.key}
                component={RouterLink}
                to="/attendance/records"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  px: 1.5,
                  py: 1,
                  borderRadius: `${radius.card}px`,
                  border: 1,
                  borderColor: "divider",
                  bgcolor: "action.hover",
                  textDecoration: "none",
                  color: "inherit",
                  flex: { xs: "1 1 100%", sm: "1 1 240px" },
                  transition: "border-color 0.15s, transform 0.15s",
                  "&:hover": {
                    borderColor: item.color,
                    transform: "translateY(-1px)",
                  },
                }}
              >
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: `${radius.sm}px`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: "action.hover",
                    color: item.color,
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </Box>
                <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                  <Typography variant="body2">{item.label}</Typography>
                  <Typography variant="caption" sx={{ color: "primary.main" }}>
                    {t("dashboard.attention.open")}
                  </Typography>
                </Box>
                <Typography variant="h6" component="span" sx={{ flexShrink: 0 }}>
                  {item.count}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </SectionCard>

      {/* Quick links */}
      <SectionCard
        title={t("attendance.overview.quickLinksSection")}
        titleComponent="h2"
        sx={{ mb: 3 }}
      >
        <Grid container spacing={2}>
          {quickLinks.map((link) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={link.key}>
              <Card
                elevation={0}
                sx={{
                  border: 1,
                  borderColor: "divider",
                  borderRadius: `${radius.card}px`,
                  height: "100%",
                }}
              >
                <CardActionArea
                  component={RouterLink}
                  to={link.to}
                  aria-label={link.title}
                  sx={{ height: "100%" }}
                >
                  <CardContent>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: `${radius.sm}px`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        bgcolor: "primary.light",
                        // 6C-B: dark's lifted `primary.main` (#9E99F1) is 2.27:1
                        // on the pale `primary.light` tile — use `primary.dark`
                        // (8.88:1) in dark; light keeps `primary.main` (5.62:1).
                        color: isDark ? "primary.dark" : "primary.main",
                        mb: 1.5,
                      }}
                    >
                      {link.icon}
                    </Box>
                    <Typography variant="h6" component="h3" sx={{ mb: 0.5 }}>
                      {link.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {link.description}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      </SectionCard>
    </PageShell>
  );
}
