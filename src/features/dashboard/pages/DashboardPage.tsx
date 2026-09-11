import AccessTime from "@mui/icons-material/AccessTime";
import Assessment from "@mui/icons-material/Assessment";
import Business from "@mui/icons-material/Business";
import Cancel from "@mui/icons-material/Cancel";
import CheckCircle from "@mui/icons-material/CheckCircle";
import Description from "@mui/icons-material/Description";
import EmojiEvents from "@mui/icons-material/EmojiEvents";
import EventBusy from "@mui/icons-material/EventBusy";
import ExpandMore from "@mui/icons-material/ExpandMore";
import GroupWork from "@mui/icons-material/GroupWork";
import Pending from "@mui/icons-material/Pending";
import People from "@mui/icons-material/People";
import Star from "@mui/icons-material/Star";
import TrendingUp from "@mui/icons-material/TrendingUp";
import Warning from "@mui/icons-material/Warning";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useState } from "react";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";
import { PageError, PageHeader, SectionCard } from "../../../components";
import { useEmployees } from "../../employee/hooks/useEmployees";
import { useAttendanceDashboard } from "../../attendance/hooks/useAttendanceDashboard";
import { useAttendanceTrend } from "../../attendance/hooks/useAttendanceTrend";
import { useDepartmentAttendanceDashboard } from "../../attendance/hooks/useDepartmentAttendanceDashboard";
import { useTopPerformanceEmployees } from "../../attendance/hooks/useTopPerformanceEmployees";
import { useLowPerformanceEmployees } from "../../attendance/hooks/useLowPerformanceEmployees";
import { useEmployeeEvaluationStatistics } from "../../employee-evaluation/hooks/useEmployeeEvaluationStatistics";
import { useEmployeeEvaluationRanking } from "../../employee-evaluation/hooks/useEmployeeEvaluationRanking";
import { EvaluationRankingType } from "../../employee-evaluation/types/employeeEvaluation.types";
import { useLeaveSummary } from "../../leave/hooks/useLeaveSummary";
import { useLeaveBalanceSummary } from "../../leave/hooks/useLeaveBalanceSummary";
import { usePayrollPeriods } from "../../payroll/hooks/usePayrollPeriods";
import { usePayrollStatistics } from "../../payroll/hooks/usePayrollStatistics";
import { usePayrollTrend } from "../../payroll/hooks/usePayrollTrend";
import { useAuditLogs } from "../../audit/hooks/useAuditLogs";
import { useEmployeeDocumentsDashboard } from "../../employee-documents/hooks/useEmployeeDocumentsDashboard";

function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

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
      <Typography variant="caption" sx={{ minWidth: 32, textAlign: "right" }}>
        {formatPercent(value)}
      </Typography>
    </Box>
  );
}

export function DashboardPage() {
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();
  const [showAllDepartments, setShowAllDepartments] = useState(false);

  const canViewEmployees = hasPermission(
    currentUser?.permissions,
    permissions.employee.view,
  );

  const canViewAttendance = hasPermission(
    currentUser?.permissions,
    permissions.attendance.view,
  );

  const canViewEvaluation = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.view,
  );

  const canViewLeave = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.view,
  );

  const canViewPayroll = hasPermission(
    currentUser?.permissions,
    permissions.payroll.view,
  );

  const canViewAudit = hasPermission(
    currentUser?.permissions,
    permissions.audit.view,
  );

  const canViewDocuments = hasPermission(
    currentUser?.permissions,
    permissions.employeeDocuments.view,
  );

  const { data: empData, isLoading: empLoading, isError: empError } = useEmployees();
  const employees = empData?.data ?? [];

  const { data: dashData, isLoading: dashLoading, isError: dashError } = useAttendanceDashboard();
  const dash = dashData?.data;

  const { data: trendData, isLoading: trendLoading, isError: trendError } = useAttendanceTrend();
  const trend = trendData?.data ?? [];

  const { data: deptData, isLoading: deptLoading, isError: deptError } = useDepartmentAttendanceDashboard();
  const departments = deptData?.data ?? [];

  const now = new Date();
  const { data: topData, isLoading: topLoading, isError: topError } = useTopPerformanceEmployees(
    now.getFullYear(),
    now.getMonth() + 1,
  );
  const topEmployees = topData?.data ?? [];

  const { data: lowData, isLoading: lowLoading, isError: lowError } = useLowPerformanceEmployees(
    now.getFullYear(),
    now.getMonth() + 1,
  );
  const lowEmployees = lowData?.data ?? [];

  const { data: evalStatsData, isLoading: evalStatsLoading, isError: evalStatsError } =
    useEmployeeEvaluationStatistics(now.getFullYear(), now.getMonth() + 1);
  const evalStats = evalStatsData?.data;

  const { data: topRankData, isLoading: topRankLoading, isError: topRankError } =
    useEmployeeEvaluationRanking({
      type: EvaluationRankingType.Top,
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      rankingCount: 5,
      groupByDepartment: false,
    });
  const topRanking = topRankData?.data ?? [];

  const { data: lowRankData, isLoading: lowRankLoading, isError: lowRankError } =
    useEmployeeEvaluationRanking({
      type: EvaluationRankingType.Low,
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      rankingCount: 5,
      groupByDepartment: false,
    });
  const lowRanking = lowRankData?.data ?? [];

  const { data: leaveSummaryData, isLoading: leaveSummaryLoading, isError: leaveSummaryError } =
    useLeaveSummary({ year: now.getFullYear() });
  const leaveSummary = leaveSummaryData?.data;

  const { data: leaveBalanceData, isLoading: leaveBalanceLoading, isError: leaveBalanceError } =
    useLeaveBalanceSummary({ year: now.getFullYear() });
  const leaveBalance = leaveBalanceData?.data;

  const { data: periodsData, isLoading: periodsLoading } = usePayrollPeriods();
  const periods = periodsData?.data ?? [];
  const latestPeriod = periods.length > 0 ? periods[0] : null;

  const { data: payrollStatsData, isLoading: payrollStatsLoading, isError: payrollStatsError } =
    usePayrollStatistics({ payrollPeriodId: latestPeriod?.id ?? 0 });
  const payrollStats = payrollStatsData?.data;

  const { data: payrollTrendData, isLoading: payrollTrendLoading, isError: payrollTrendError } =
    usePayrollTrend({ year: now.getFullYear() });
  const payrollTrend = payrollTrendData?.data ?? [];

  const { data: auditData, isLoading: auditLoading, isError: auditError } =
    useAuditLogs({ pageNumber: 1, pageSize: 10 });
  const auditLogs = auditData?.data?.items ?? [];

  const { data: docsDashData, isLoading: docsDashLoading, isError: docsDashError } =
    useEmployeeDocumentsDashboard();
  const docsDash = docsDashData?.data;

  const visibleDepartments = showAllDepartments ? departments : departments.slice(0, 5);

  return (
    <Box>
      <PageHeader
        title={t("dashboard.title")}
        subtitle={t("dashboard.welcomeBack", {
          name: currentUser?.fullName ?? "",
        })}
      />

      {/* KPI Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          {t("dashboard.kpi.title")}
        </Typography>

        {canViewEmployees && (
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              elevation={0}
              sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
            >
              <CardContent
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  p: 3,
                  "&:last-child": { pb: 3 },
                }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: "primary.light",
                    color: "primary.dark",
                    flexShrink: 0,
                  }}
                >
                  <People fontSize="small" />
                </Box>
                <Box>
                  {empLoading ? (
                    <Skeleton variant="text" width={60} height={32} />
                  ) : empError ? (
                    <Alert severity="error" sx={{ py: 0 }}>
                      {t("dashboard.kpi.loadError")}
                    </Alert>
                  ) : (
                    <Typography variant="h4" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                      {employees.length}
                    </Typography>
                  )}
                  <Typography variant="body2" color="text.secondary">
                    {t("dashboard.kpi.totalEmployees")}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Box>

      {empError && !empLoading && (
        <PageError message={t("dashboard.kpi.loadError")} />
      )}

      {/* Attendance Section */}
      {canViewAttendance && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            {t("dashboard.attendance.sectionTitle")}
          </Typography>

          {/* Row 1: Today + Trend */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            {/* Today's Attendance */}
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard
                title={t("dashboard.attendance.todaySummary")}
                noPadding
              >
                {dashLoading ? (
                  <Box sx={{ p: 3 }}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : dashError ? (
                  <Alert severity="error" sx={{ m: 3 }}>
                    {t("dashboard.attendance.loadError")}
                  </Alert>
                ) : !dash ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.attendance.noTrendData")}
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
                            <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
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
              <SectionCard
                title={t("dashboard.attendance.trend")}
                noPadding
              >
                {trendLoading ? (
                  <Box sx={{ p: 3 }}>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : trendError ? (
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
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>{t("dashboard.attendance.date")}</TableCell>
                          <TableCell>{t("dashboard.attendance.attendanceRate")}</TableCell>
                          <TableCell align="right">{t("dashboard.attendance.present")}</TableCell>
                          <TableCell align="right">{t("dashboard.attendance.absent")}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {trend.map((row) => {
                          const total = row.present + row.absent + row.onLeave;
                          const rate = total > 0 ? (row.present / total) * 100 : 0;

                          return (
                            <TableRow key={row.date}>
                              <TableCell>
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                  {row.date}
                                </Typography>
                              </TableCell>
                              <TableCell sx={{ minWidth: 140 }}>
                                <TrendBar
                                  value={rate}
                                  color={rate >= 80 ? "success.main" : rate >= 60 ? "warning.main" : "error.main"}
                                />
                              </TableCell>
                              <TableCell align="right">
                                <Typography variant="body2" color="success.main" sx={{ fontWeight: 500 }}>
                                  {row.present}
                                </Typography>
                              </TableCell>
                              <TableCell align="right">
                                <Typography variant="body2" color="error.main" sx={{ fontWeight: 500 }}>
                                  {row.absent}
                                </Typography>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </SectionCard>
            </Grid>
          </Grid>

          {/* Row 2: Department Attendance */}
          <SectionCard
            title={t("dashboard.attendance.departmentAttendance")}
            noPadding
            sx={{ mb: 3 }}
          >
            {deptLoading ? (
              <Box sx={{ p: 3 }}>
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                ))}
              </Box>
            ) : deptError ? (
              <Alert severity="error" sx={{ m: 3 }}>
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
                <TableContainer>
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
                              {dept.departmentName}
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
                          <TableCell align="right">
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 1 }}>
                              <Box sx={{ width: 60 }}>
                                <LinearProgress
                                  variant="determinate"
                                  value={dept.attendanceRate}
                                  sx={{
                                    height: 4,
                                    borderRadius: 2,
                                    backgroundColor: "action.hover",
                                    "& .MuiLinearProgress-bar": {
                                      borderRadius: 2,
                                      backgroundColor:
                                        dept.attendanceRate >= 80
                                          ? "success.main"
                                          : dept.attendanceRate >= 60
                                            ? "warning.main"
                                            : "error.main",
                                    },
                                  }}
                                />
                              </Box>
                              <Typography variant="caption" sx={{ minWidth: 32 }}>
                                {formatPercent(dept.attendanceRate)}
                              </Typography>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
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
                        ? t("common.cancel")
                        : t("dashboard.attendance.showMore", { count: departments.length - 5 })}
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
              <SectionCard
                title={t("dashboard.attendance.topPerformance")}
                noPadding
              >
                {topLoading ? (
                  <Box sx={{ p: 3 }}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : topError ? (
                  <Alert severity="error" sx={{ m: 3 }}>
                    {t("dashboard.attendance.loadError")}
                  </Alert>
                ) : topEmployees.length === 0 ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.attendance.noPerformanceData")}
                    </Alert>
                  </Box>
                ) : (
                  <TableContainer>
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
                                {emp.departmentName}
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
                  </TableContainer>
                )}
              </SectionCard>
            </Grid>

            {/* Low Performance */}
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard
                title={t("dashboard.attendance.lowPerformance")}
                noPadding
              >
                {lowLoading ? (
                  <Box sx={{ p: 3 }}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : lowError ? (
                  <Alert severity="error" sx={{ m: 3 }}>
                    {t("dashboard.attendance.loadError")}
                  </Alert>
                ) : lowEmployees.length === 0 ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.attendance.noPerformanceData")}
                    </Alert>
                  </Box>
                ) : (
                  <TableContainer>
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
                                {emp.departmentName}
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
                  </TableContainer>
                )}
              </SectionCard>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Employee Evaluation Section */}
      {canViewEvaluation && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            {t("dashboard.evaluation.sectionTitle")}
          </Typography>

          {/* Row 1: Statistics */}
          <SectionCard
            title={t("dashboard.evaluation.statisticsTitle")}
            noPadding
            sx={{ mb: 3 }}
          >
            {evalStatsLoading ? (
              <Box sx={{ p: 3 }}>
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                ))}
              </Box>
            ) : evalStatsError ? (
              <Alert severity="error" sx={{ m: 3 }}>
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
                    { key: "averageScore", value: evalStats.averageScore.toFixed(1), icon: <Assessment fontSize="small" />, color: "info.main" },
                    { key: "highestScore", value: evalStats.highestScore.toFixed(1), icon: <Star fontSize="small" />, color: "warning.main" },
                    { key: "lowestScore", value: evalStats.lowestScore.toFixed(1), icon: <Warning fontSize="small" />, color: "error.main" },
                  ].map((item) => (
                    <Box
                      key={item.key}
                      sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 120 }}
                    >
                      <Box sx={{ color: item.color }}>{item.icon}</Box>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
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
                  <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
                    {t("dashboard.evaluation.ratingDistribution")}
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                    {[
                      { key: "excellent", value: evalStats.excellentEmployees, color: "#4caf50" },
                      { key: "veryGood", value: evalStats.veryGoodEmployees, color: "#2196f3" },
                      { key: "good", value: evalStats.goodEmployees, color: "#ff9800" },
                      { key: "acceptable", value: evalStats.acceptableEmployees, color: "#ff9800" },
                      { key: "poor", value: evalStats.poorEmployees, color: "#f44336" },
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
              <SectionCard
                title={t("dashboard.evaluation.topRanking")}
                noPadding
              >
                {topRankLoading ? (
                  <Box sx={{ p: 3 }}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : topRankError ? (
                  <Alert severity="error" sx={{ m: 3 }}>
                    {t("dashboard.evaluation.loadError")}
                  </Alert>
                ) : topRanking.length === 0 ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.evaluation.noData")}
                    </Alert>
                  </Box>
                ) : (
                  <TableContainer>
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
                                {emp.departmentName}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {emp.totalScore.toFixed(1)}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              {(() => {
                                const rateColors: Record<number, string> = {
                                  0: "error.main",
                                  1: "warning.main",
                                  2: "info.main",
                                  3: "primary.main",
                                  4: "success.main",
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
                  </TableContainer>
                )}
              </SectionCard>
            </Grid>

            {/* Low Ranking */}
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard
                title={t("dashboard.evaluation.lowRanking")}
                noPadding
              >
                {lowRankLoading ? (
                  <Box sx={{ p: 3 }}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : lowRankError ? (
                  <Alert severity="error" sx={{ m: 3 }}>
                    {t("dashboard.evaluation.loadError")}
                  </Alert>
                ) : lowRanking.length === 0 ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.evaluation.noData")}
                    </Alert>
                  </Box>
                ) : (
                  <TableContainer>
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
                                {emp.departmentName}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" sx={{ fontWeight: 600, color: "error.main" }}>
                                {emp.totalScore.toFixed(1)}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              {(() => {
                                const rateColors: Record<number, string> = {
                                  0: "error.main",
                                  1: "warning.main",
                                  2: "info.main",
                                  3: "primary.main",
                                  4: "success.main",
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
                  </TableContainer>
                )}
              </SectionCard>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Leave Section */}
      {canViewLeave && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            {t("dashboard.leave.sectionTitle")}
          </Typography>

          {/* Row 1: Leave Summary + Balance */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            {/* Leave Summary */}
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard
                title={t("dashboard.leave.leaveSummary")}
                noPadding
              >
                {leaveSummaryLoading ? (
                  <Box sx={{ p: 3 }}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : leaveSummaryError ? (
                  <Alert severity="error" sx={{ m: 3 }}>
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
                            <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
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
                      <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
                        {t("dashboard.leave.daysByType")}
                      </Typography>
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                        {[
                          { key: "annualDays", value: leaveSummary.annualDays, color: "#2196f3" },
                          { key: "sickDays", value: leaveSummary.sickDays, color: "#ff9800" },
                          { key: "emergencyDays", value: leaveSummary.emergencyDays, color: "#f44336" },
                          { key: "unpaidDays", value: leaveSummary.unpaidDays, color: "#9e9e9e" },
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
              <SectionCard
                title={t("dashboard.leave.balanceOverview")}
                noPadding
              >
                {leaveBalanceLoading ? (
                  <Box sx={{ p: 3 }}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : leaveBalanceError ? (
                  <Alert severity="error" sx={{ m: 3 }}>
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
                            <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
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
                      <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
                        {t("dashboard.leave.usageRate")}
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Box sx={{ flexGrow: 1 }}>
                          <LinearProgress
                            variant="determinate"
                            value={
                              leaveBalance.totalBalanceDays > 0
                                ? (leaveBalance.usedDays / leaveBalance.totalBalanceDays) * 100
                                : 0
                            }
                            sx={{
                              height: 8,
                              borderRadius: 4,
                              backgroundColor: "action.hover",
                              "& .MuiLinearProgress-bar": {
                                borderRadius: 4,
                                backgroundColor:
                                  leaveBalance.totalBalanceDays > 0 &&
                                  (leaveBalance.usedDays / leaveBalance.totalBalanceDays) * 100 >= 80
                                    ? "error.main"
                                    : leaveBalance.totalBalanceDays > 0 &&
                                        (leaveBalance.usedDays / leaveBalance.totalBalanceDays) * 100 >= 50
                                      ? "warning.main"
                                      : "success.main",
                              },
                            }}
                          />
                        </Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 40, textAlign: "right" }}>
                          {leaveBalance.totalBalanceDays > 0
                            ? formatPercent((leaveBalance.usedDays / leaveBalance.totalBalanceDays) * 100)
                            : "0%"}
                        </Typography>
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
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            {t("dashboard.payroll.sectionTitle")}
          </Typography>

          {periodsLoading ? (
            <Box sx={{ mb: 3 }}>
              <Skeleton variant="text" height={32} width={200} sx={{ mb: 1 }} />
              <Grid container spacing={3}>
                {[1, 2, 3].map((i) => (
                  <Grid key={i} size={{ xs: 12, md: 4 }}>
                    <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 3 }} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          ) : periods.length === 0 ? (
            <SectionCard title={t("dashboard.payroll.summaryTitle")}>
              <Box sx={{ p: 3 }}>
                <Alert severity="info">
                  {t("dashboard.payroll.noPeriods")}
                </Alert>
              </Box>
            </SectionCard>
          ) : (
            <>
              {/* Period indicator */}
              {latestPeriod && (
                <Box sx={{ mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    {t("dashboard.payroll.period")}:
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {latestPeriod.month}/{latestPeriod.year}
                  </Typography>
                </Box>
              )}

              {/* Row 1: Statistics */}
              <SectionCard
                title={t("dashboard.payroll.statisticsTitle")}
                noPadding
                sx={{ mb: 3 }}
              >
                {payrollStatsLoading ? (
                  <Box sx={{ p: 3 }}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : payrollStatsError ? (
                  <Alert severity="error" sx={{ m: 3 }}>
                    {t("dashboard.payroll.loadError")}
                  </Alert>
                ) : !payrollStats ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.payroll.noData")}
                    </Alert>
                  </Box>
                ) : (
                  <Box sx={{ p: 3 }}>
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 3 }}>
                      {[
                        { key: "employeesCount", value: payrollStats.employeesCount, icon: <People fontSize="small" />, color: "primary.main" },
                        { key: "totalNetSalary", value: payrollStats.totalNetSalary.toLocaleString(), icon: <TrendingUp fontSize="small" />, color: "success.main" },
                        { key: "totalGrossSalary", value: payrollStats.totalGrossSalary.toLocaleString(), icon: <Assessment fontSize="small" />, color: "info.main" },
                        { key: "totalDeductions", value: payrollStats.totalDeductions.toLocaleString(), icon: <Warning fontSize="small" />, color: "error.main" },
                        { key: "averageNetSalary", value: payrollStats.averageNetSalary.toLocaleString(), icon: <Star fontSize="small" />, color: "warning.main" },
                      ].map((item) => (
                        <Box
                          key={item.key}
                          sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 120 }}
                        >
                          <Box sx={{ color: item.color }}>{item.icon}</Box>
                          <Box>
                            <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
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
                      <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
                        {t("dashboard.payroll.period")}
                      </Typography>
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                        {[
                          { key: "draft", value: payrollStats.draftEmployeesCount, color: "#9e9e9e" },
                          { key: "calculated", value: payrollStats.calculatedEmployeesCount, color: "#2196f3" },
                          { key: "approved", value: payrollStats.approvedEmployeesCount, color: "#ff9800" },
                          { key: "paid", value: payrollStats.paidEmployeesCount, color: "#4caf50" },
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
              <SectionCard
                title={t("dashboard.payroll.trendTitle")}
                noPadding
                sx={{ mb: 3 }}
              >
                {payrollTrendLoading ? (
                  <Box sx={{ p: 3 }}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : payrollTrendError ? (
                  <Alert severity="error" sx={{ m: 3 }}>
                    {t("dashboard.payroll.loadError")}
                  </Alert>
                ) : payrollTrend.length === 0 ? (
                  <Box sx={{ p: 3 }}>
                    <Alert severity="info">
                      {t("dashboard.payroll.noData")}
                    </Alert>
                  </Box>
                ) : (
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>{t("dashboard.payroll.period")}</TableCell>
                          <TableCell align="right">{t("dashboard.payroll.totalGrossSalary")}</TableCell>
                          <TableCell align="right">{t("dashboard.payroll.totalNetSalary")}</TableCell>
                          <TableCell align="right">{t("dashboard.payroll.totalDeductions")}</TableCell>
                          <TableCell align="right">{t("dashboard.payroll.totalOvertime")}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {payrollTrend.map((row) => (
                          <TableRow key={row.payrollPeriodId}>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {row.period}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {row.totalGrossSalary.toLocaleString()}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" color="success.main" sx={{ fontWeight: 500 }}>
                                {row.totalNetSalary.toLocaleString()}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" color="error.main" sx={{ fontWeight: 500 }}>
                                {row.totalDeductions.toLocaleString()}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              {row.totalOvertime.toLocaleString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </SectionCard>
            </>
          )}
        </Box>
      )}

      {/* Documents + Activity Section */}
      {(canViewDocuments || canViewAudit) && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            {t("dashboard.documentsActivity.sectionTitle")}
          </Typography>

          {/* Documents Widget */}
          {canViewDocuments && (
            <Box sx={{ mb: 3 }}>
              <SectionCard
                title={t("dashboard.documents.title")}
                noPadding
              >
                {docsDashLoading ? (
                  <Box sx={{ p: 3 }}>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                    ))}
                  </Box>
                ) : docsDashError ? (
                  <Alert severity="error" sx={{ m: 3 }}>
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
                            <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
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
                        <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
                          {t("dashboard.documents.attention")}
                        </Typography>
                        <TableContainer>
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
                                      {item.expiryDate
                                        ? new Date(item.expiryDate).toLocaleDateString()
                                        : "—"}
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
                        </TableContainer>
                      </Box>
                    )}
                  </Box>
                )}
              </SectionCard>
            </Box>
          )}

          {/* Activity Widget */}
          {canViewAudit && (
            <SectionCard
              title={t("dashboard.activity.sectionTitle")}
              noPadding
            >
              {auditLoading ? (
                <Box sx={{ p: 3 }}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
                  ))}
                </Box>
              ) : auditError ? (
                <Alert severity="error" sx={{ m: 3 }}>
                  {t("dashboard.activity.loadError")}
                </Alert>
              ) : auditLogs.length === 0 ? (
                <Box sx={{ p: 3 }}>
                  <Alert severity="info">
                    {t("dashboard.activity.noData")}
                  </Alert>
                </Box>
              ) : (
                <TableContainer>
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
                              {log.action}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="text.secondary">
                              {log.entityName}
                              {log.entityId && (
                                <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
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
                              {new Date(log.createdOn).toLocaleString()}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </SectionCard>
          )}
        </Box>
      )}
    </Box>
  );
}
