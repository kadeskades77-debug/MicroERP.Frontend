import { useMemo } from "react";

import AccessTime from "@mui/icons-material/AccessTime";
import AccountBalance from "@mui/icons-material/AccountBalance";
import AccountBalanceWallet from "@mui/icons-material/AccountBalanceWallet";
import Assessment from "@mui/icons-material/Assessment";
import Balance from "@mui/icons-material/Balance";
import EventNote from "@mui/icons-material/EventNote";
import Groups from "@mui/icons-material/Groups";
import History from "@mui/icons-material/History";
import Payments from "@mui/icons-material/Payments";
import Percent from "@mui/icons-material/Percent";
import Receipt from "@mui/icons-material/Receipt";
import RequestQuote from "@mui/icons-material/RequestQuote";
import TrendingDown from "@mui/icons-material/TrendingDown";
import TrendingUp from "@mui/icons-material/TrendingUp";
import Visibility from "@mui/icons-material/Visibility";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Grid,
  IconButton,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import {
  formatDate,
  formatDateTime,
  formatNumber,
  useTranslation,
} from "../../../app/i18n";
import { radius } from "../../../app/theme/tokens";
import {
  AccessDenied,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  SectionCard,
  StatCard,
  StatusBadge,
  TableRegion,
} from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { PayrollTrendChart } from "../../dashboard/components";
import { usePayrollAuditLogs } from "../hooks/usePayrollAuditLogs";
import { usePayrollPeriods } from "../hooks/usePayrollPeriods";
import { usePayrollStatistics } from "../hooks/usePayrollStatistics";
import { usePayrollTrend } from "../hooks/usePayrollTrend";
import { PayrollStatus } from "../types/payroll.types";
import { pickDefaultPeriodSelection } from "../utils/periodSelection";
import {
  MONTH_NAMES,
  formatCurrency,
  getPeriodStatusKey,
  getPeriodStatusVariant,
  getPayrollStatusVariant,
} from "../utils/payrollUtils";

// D-3: 3 columns from md up instead of 4/6 — at 1440px six-across left each
// StatCard ~160px wide, so 28px currency values wrapped mid-number and labels
// ellipsized ("Total Gross S…"). minmax(0, 1fr) stops grid tracks from being
// forced wider than 1fr by the nowrap label's min-content width.
const kpiGridSx = {
  display: "grid",
  gridTemplateColumns: {
    xs: "repeat(2, minmax(0, 1fr))",
    sm: "repeat(3, minmax(0, 1fr))",
    md: "repeat(3, minmax(0, 1fr))",
    lg: "repeat(3, minmax(0, 1fr))",
  },
  gap: 2,
} as const;

function KpiSkeletonGrid({ rows }: { rows?: number }) {
  const { t } = useTranslation();

  return (
    <Box
      role="status"
      aria-label={t("common.loading")}
      sx={kpiGridSx}
    >
      {Array.from({ length: rows ?? 4 }).map((_, index) => (
        <Skeleton
          key={index}
          variant="rectangular"
          height={84}
          sx={{ borderRadius: 2, bgcolor: "action.hover" }}
        />
      ))}
    </Box>
  );
}

export function PayrollOverviewPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  // 6C-B: dark lifts `palette.primary.main`, so `primary.main` as an icon
  // foreground on the `primary.light` tile falls to 2.27:1 (was 5.62:1).
  // Dark uses the existing `primary.dark` shade instead (8.88:1); light
  // keeps `primary.main` unchanged.
  const isDark = theme.palette.mode === "dark";
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);

  const periodsQuery = usePayrollPeriods({ enabled: canView });
  const periods = useMemo(() => periodsQuery.data?.data ?? [], [periodsQuery.data]);
  // Display ordering only (newest first); selection uses D1 below.
  const sortedPeriods = useMemo(
    () => [...periods].sort((a, b) => b.year - a.year || b.month - a.month),
    [periods],
  );

  // D1: shared rule — latest CLOSED period (Year/Month desc), falling back
  // to the latest period of any status when no closed period exists.
  const selection = useMemo(() => pickDefaultPeriodSelection(periods), [periods]);
  const selectedPeriod = useMemo(
    () =>
      selection && selection.kind === "single"
        ? (periods.find((period) => period.id === selection.periodId) ?? null)
        : null,
    [selection, periods],
  );
  const selectedPeriodId = selectedPeriod?.id ?? 0;

  const statsQuery = usePayrollStatistics(
    { payrollPeriodId: selectedPeriodId },
    { enabled: canView },
  );
  const stats = statsQuery.data?.data;

  // Never present statistics as the selected period's data when the
  // response payload belongs to a different period.
  const statsMismatch =
    stats !== undefined &&
    stats !== null &&
    selectedPeriod !== null &&
    stats.payrollPeriodId !== selectedPeriod.id;

  const selectedPeriodStatusKey = selectedPeriod
    ? getPeriodStatusKey(selectedPeriod.status)
    : undefined;

  const canViewAudit = hasPermission(currentUser?.permissions, permissions.audit.view);
  const canViewLoans = hasPermission(currentUser?.permissions, permissions.payrollLoan.view);

  // W5: scope the "Payroll Processing History" card to payroll-period
  // audit entries, matching PayrollProcessingHistoryPage's convention.
  const activityQuery = usePayrollAuditLogs(
    { pageNumber: 1, pageSize: 5, entityName: "PayrollPeriod" },
    canView && canViewAudit,
  );
  const activityItems = activityQuery.data?.data?.items ?? [];

  // Trend scope follows the same selected period as the Dashboard (D1).
  const trendYear = selectedPeriod?.year ?? 0;
  const trendQuery = usePayrollTrend(
    { year: trendYear },
    { enabled: canView && selectedPeriod !== null },
  );
  const trendItems = trendQuery.data?.data ?? [];

  if (!canView) {
    return (
      <PageShell>
        <PageHeader
          title={t("payroll.overview.title")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payroll.overview.title") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  const quickLinks = [
    {
      key: "adjustments",
      to: "/payroll/adjustments",
      icon: <Payments />,
      title: t("adjustment.title"),
      description: t("adjustment.subtitle"),
    },
    {
      key: "salaryComponents",
      to: "/payroll/salary-components",
      icon: <AccountBalance />,
      title: t("salaryComponent.title"),
      description: t("salaryComponent.subtitle"),
    },
    {
      key: "reports",
      to: "/payroll/reports/summary",
      icon: <Assessment />,
      title: t("payrollReports.title"),
      description: t("payrollReports.summaryDescription"),
    },
    {
      key: "reconciliation",
      to: "/payroll/reconciliation",
      icon: <Balance />,
      title: t("payroll.reconciliation.title"),
      description: t("payroll.reconciliation.subtitle"),
    },
    {
      key: "comparison",
      to: "/payroll/comparison",
      icon: <Assessment />,
      title: t("payroll.comparison.title"),
      description: t("payroll.comparison.subtitle"),
    },
  ];
  if (canViewLoans) {
    quickLinks.push({
      key: "loans",
      to: "/payroll/loans",
      icon: <RequestQuote />,
      title: t("loan.title"),
      description: t("loan.subtitle"),
    });
  }
  if (canView && canViewAudit) {
    quickLinks.push({
      key: "processingHistory",
      to: "/payroll/processing-history",
      icon: <History />,
      title: t("navigation.payrollProcessingHistory"),
      description: t("payrollHistory.subtitle"),
    });
  }

  return (
    <PageShell>
      <PageHeader
        title={t("payroll.overview.title")}
        subtitle={t("payroll.overview.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payroll.overview.title") },
        ]}
      />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: { xs: 2, sm: 3 },
        }}
      >
        <SectionCard
          title={t("payroll.overview.summaryTitle")}
          subtitle={t("payroll.overview.summarySubtitle")}
          titleComponent="h2"
        >
          {periodsQuery.isLoading ? (
            <KpiSkeletonGrid rows={6} />
          ) : periodsQuery.isError ? (
            <PageError
              message={getApiErrorMessage(periodsQuery.error, t("payroll.loadError"))}
              action={
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => void periodsQuery.refetch()}
                >
                  {t("common.refresh")}
                </Button>
              }
            />
          ) : sortedPeriods.length === 0 ? (
            <EmptyState
              titleComponent="h3"
              icon={<EventNote sx={{ fontSize: "3rem" }} />}
              title={t("payroll.noPeriods")}
              description={t("payroll.noPeriodsDescription")}
            />
          ) : (
            <>
              {selectedPeriod ? (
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
                    {t("payroll.period")}:
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {t(MONTH_NAMES[selectedPeriod.month - 1])}{" "}
                    {selectedPeriod.year}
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
              ) : null}
              {statsQuery.isLoading ? (
                <KpiSkeletonGrid rows={6} />
              ) : statsQuery.isError ? (
                <PageError
                  message={getApiErrorMessage(statsQuery.error, t("payroll.loadError"))}
                  action={
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => void statsQuery.refetch()}
                    >
                      {t("common.refresh")}
                    </Button>
                  }
                />
              ) : statsMismatch ? (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  {t("payroll.periodMismatch")}
                </Alert>
              ) : !stats || !selectedPeriod ? (
                <EmptyState
                  titleComponent="h3"
                  icon={<Receipt sx={{ fontSize: "3rem" }} />}
                  title={t("payroll.noPayrolls")}
                  description={t("payroll.noPayrollsDescription")}
                />
              ) : stats.employeesCount === 0 ? (
                <EmptyState
                  titleComponent="h3"
                  icon={<Receipt sx={{ fontSize: "3rem" }} />}
                  title={t("payroll.noPayrolls")}
                  description={t("payroll.noPayrollsDescription")}
                />
              ) : (
                <Box sx={kpiGridSx}>
                <StatCard
                  icon={<Groups />}
                  label={t("payroll.employeesCount")}
                  value={formatNumber(stats.employeesCount)}
                  color={isDark ? theme.palette.primary.dark : theme.palette.primary.main}
                  lightColor={theme.palette.primary.light}
                />
                <StatCard
                  icon={<Payments />}
                  label={t("payroll.totalGrossSalary")}
                  value={formatCurrency(stats.totalGrossSalary)}
                  color={theme.palette.info.main}
                  lightColor={theme.palette.info.light}
                />
                <StatCard
                  icon={<AccountBalanceWallet />}
                  label={t("payroll.totalNetSalary")}
                  value={formatCurrency(stats.totalNetSalary)}
                  color={theme.palette.success.main}
                  lightColor={theme.palette.success.light}
                />
                <StatCard
                  icon={<TrendingDown />}
                  label={t("payroll.totalDeductions")}
                  value={formatCurrency(stats.totalDeductions)}
                  color={theme.palette.error.main}
                  lightColor={theme.palette.error.light}
                />
                <StatCard
                  icon={<Percent />}
                  label={t("payrollReports.averageNetSalary")}
                  value={formatCurrency(stats.averageNetSalary)}
                  color={theme.palette.warning.main}
                  lightColor={theme.palette.warning.light}
                />
                <StatCard
                  icon={<AccessTime />}
                  label={t("payroll.totalOvertime")}
                  value={formatCurrency(stats.totalOvertime)}
                  color={theme.palette.secondary.main}
                  lightColor={theme.palette.secondary.light}
                />
                </Box>
              )}
            </>
          )}
        </SectionCard>
        <SectionCard
          title={t("payroll.overview.periodsTitle")}
          subtitle={t("payroll.overview.periodsSubtitle")}
          titleComponent="h2"
          action={
            <Button
              variant="outlined"
              size="small"
              component={RouterLink}
              to="/payroll/periods"
            >
              {t("common.viewAll")}
            </Button>
          }
        >
          {periodsQuery.isLoading ? (
            <LoadingSkeleton rows={5} columns={5} />
          ) : periodsQuery.isError ? (
            <PageError
              message={getApiErrorMessage(periodsQuery.error, t("payroll.loadError"))}
              action={
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => void periodsQuery.refetch()}
                >
                  {t("common.refresh")}
                </Button>
              }
            />
          ) : sortedPeriods.length === 0 ? (
            <EmptyState
              titleComponent="h3"
              icon={<EventNote sx={{ fontSize: "3rem" }} />}
              title={t("payroll.noPeriods")}
              description={t("payroll.noPeriodsDescription")}
            />
          ) : (
            <TableRegion label={t("payroll.overview.periodsTitle")}>
              <Table sx={{ minWidth: { xs: 520, sm: 720 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("payroll.year")}</TableCell>
                    <TableCell>{t("payroll.month")}</TableCell>
                    <TableCell>{t("payroll.startDate")}</TableCell>
                    <TableCell>{t("payroll.endDate")}</TableCell>
                    <TableCell align="right">{t("payroll.status")}</TableCell>
                    <TableCell sx={{ width: 72 }} align="right">
                      {t("common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sortedPeriods.map((period) => {
                    const statusKey = getPeriodStatusKey(period.status);

                    return (
                    <TableRow
                      key={period.id}
                      hover
                      selected={period.id === selectedPeriod?.id}
                      sx={{
                        cursor: "pointer",
                        "&:hover": { backgroundColor: "action.hover" },
                      }}
                      onClick={() => navigate(`/payroll/periods/${period.id}`)}
                      {...rowKeyboardProps(() =>
                        navigate(`/payroll/periods/${period.id}`),
                      )}
                    >
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {period.year}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {t(MONTH_NAMES[period.month - 1])}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {formatDate(period.startDate)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {formatDate(period.endDate)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        {statusKey ? (
                          <StatusBadge
                            label={t(statusKey)}
                            variant={getPeriodStatusVariant(period.status)}
                          />
                        ) : null}
                      </TableCell>
                      <TableCell
                        align="right"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                          }}
                        >
                          <Tooltip title={t("common.view")}>
                            <IconButton
                              size="small"
                              aria-label={t("common.view")}
                              onClick={() =>
                                navigate(`/payroll/periods/${period.id}`)
                              }
                              sx={{ color: "text.secondary" }}
                            >
                              <Visibility fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableRegion>
          )}
        </SectionCard>
        <SectionCard
          title={t("payroll.overview.processingTitle")}
          subtitle={t("payroll.overview.processingSubtitle")}
          titleComponent="h2"
          action={
            canView && canViewAudit ? (
              <Button
                variant="outlined"
                size="small"
                component={RouterLink}
                to="/payroll/processing-history"
              >
                {t("common.viewAll")}
              </Button>
            ) : undefined
          }
        >
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {periodsQuery.isLoading || statsQuery.isLoading ? (
              <Box role="status" aria-label={t("common.loading")}>
                <Skeleton
                  variant="rectangular"
                  height={140}
                  sx={{ borderRadius: 2, bgcolor: "action.hover" }}
                />
              </Box>
            ) : periodsQuery.isError ? (
              <PageError
                message={getApiErrorMessage(periodsQuery.error, t("payroll.loadError"))}
                action={
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => void periodsQuery.refetch()}
                  >
                    {t("common.refresh")}
                  </Button>
                }
              />
            ) : statsQuery.isError ? (
              <PageError
                message={getApiErrorMessage(statsQuery.error, t("payroll.loadError"))}
                action={
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => void statsQuery.refetch()}
                  >
                    {t("common.refresh")}
                  </Button>
                }
              />
            ) : statsMismatch ? (
              <Alert severity="warning">{t("payroll.periodMismatch")}</Alert>
            ) : stats ? (
              <Box>
                <Typography
                  variant="h6"
                  component="h3"
                  sx={{ fontWeight: 600, fontSize: "0.9375rem", mb: 2 }}
                >
                  {t("payrollReports.statusBreakdown")}
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(4, 1fr)" },
                    gap: 2,
                  }}
                >
                  {[
                    {
                      key: "draft",
                      label: t("payroll.statusDraft"),
                      count: stats.draftEmployeesCount,
                      color: "text.secondary",
                      variant: getPayrollStatusVariant(PayrollStatus.Draft),
                    },
                    {
                      key: "calculated",
                      label: t("payroll.statusCalculated"),
                      count: stats.calculatedEmployeesCount,
                      color: "info.main",
                      variant: getPayrollStatusVariant(PayrollStatus.Calculated),
                    },
                    {
                      key: "approved",
                      label: t("payroll.statusApproved"),
                      count: stats.approvedEmployeesCount,
                      color: "warning.main",
                      variant: getPayrollStatusVariant(PayrollStatus.Approved),
                    },
                    {
                      key: "paid",
                      label: t("payroll.statusPaid"),
                      count: stats.paidEmployeesCount,
                      color: "success.main",
                      variant: getPayrollStatusVariant(PayrollStatus.Paid),
                    },
                  ].map((item) => (
                    <Box
                      key={item.key}
                      sx={{
                        textAlign: "center",
                        p: 2,
                        borderRadius: `${radius.card}px`,
                        bgcolor: "action.hover",
                      }}
                    >
                      <Typography
                        variant="h4"
                        sx={{ fontWeight: 700, color: item.color, mb: 1 }}
                      >
                        {item.count}
                      </Typography>
                      <StatusBadge label={item.label} variant={item.variant} />
                    </Box>
                  ))}
                </Box>
              </Box>
            ) : (
              <EmptyState
                titleComponent="h3"
                icon={<Receipt sx={{ fontSize: "3rem" }} />}
                title={t("payroll.noPayrolls")}
                description={t("payroll.noPayrollsDescription")}
              />
            )}

            {canView && canViewAudit ? (
              <Box>
                <Typography
                  variant="h6"
                  component="h3"
                  sx={{ fontWeight: 600, fontSize: "0.9375rem", mb: 2 }}
                >
                  {t("payrollHistory.title")}
                </Typography>
                {activityQuery.isLoading ? (
                  <LoadingSkeleton rows={3} columns={4} />
                ) : activityQuery.isError ? (
                  <PageError
                    message={getApiErrorMessage(
                      activityQuery.error,
                      t("payrollHistory.loadError"),
                    )}
                    action={
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => void activityQuery.refetch()}
                      >
                        {t("common.refresh")}
                      </Button>
                    }
                  />
                ) : activityItems.length === 0 ? (
                  <EmptyState
                    titleComponent="h3"
                    title={t("payrollHistory.noRecords")}
                    description={t("payrollHistory.noRecordsDescription")}
                  />
                ) : (
                  <TableRegion label={t("payrollHistory.title")}>
                    <Table sx={{ minWidth: { xs: 480, sm: 720 } }}>
                      <TableHead>
                        <TableRow>
                          <TableCell>{t("payrollHistory.dateTime")}</TableCell>
                          <TableCell>{t("payrollHistory.user")}</TableCell>
                          <TableCell>{t("payrollHistory.action")}</TableCell>
                          <TableCell>{t("payrollHistory.entity")}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {activityItems.map((log) => (
                          <TableRow key={log.id}>
                            <TableCell>
                              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                                {formatDateTime(log.createdOn)}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">
                                {log.userName ?? ""}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {log.action}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">{log.entityName}</Typography>
                              {log.entityId ? (
                                <Typography
                                  variant="caption"
                                  sx={{ color: "text.secondary", display: "block" }}
                                >
                                  {log.entityId}
                                </Typography>
                              ) : null}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableRegion>
                )}
              </Box>
            ) : null}
          </Box>
        </SectionCard>
        <SectionCard
          title={t("payroll.overview.trendsTitle")}
          subtitle={t("payroll.overview.trendsSubtitle")}
          titleComponent="h2"
          action={
            <Button
              variant="outlined"
              size="small"
              component={RouterLink}
              to="/payroll/reports/trend"
            >
              {t("common.viewAll")}
            </Button>
          }
        >
          {periodsQuery.isLoading ? (
            <Box
              role="status"
              aria-label={t("common.loading")}
              sx={{ py: 1 }}
            >
              <Skeleton
                variant="rectangular"
                height={300}
                sx={{ borderRadius: 2, bgcolor: "action.hover" }}
              />
            </Box>
          ) : periodsQuery.isError ? (
            <PageError
              message={getApiErrorMessage(periodsQuery.error, t("payroll.loadError"))}
              action={
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => void periodsQuery.refetch()}
                >
                  {t("common.refresh")}
                </Button>
              }
            />
          ) : trendQuery.isLoading ? (
            <Box
              role="status"
              aria-label={t("common.loading")}
              sx={{ py: 1 }}
            >
              <Skeleton
                variant="rectangular"
                height={300}
                sx={{ borderRadius: 2, bgcolor: "action.hover" }}
              />
            </Box>
          ) : trendQuery.isError ? (
            <PageError
              message={getApiErrorMessage(trendQuery.error, t("payroll.loadError"))}
              action={
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => void trendQuery.refetch()}
                >
                  {t("common.refresh")}
                </Button>
              }
            />
          ) : trendItems.length === 0 ? (
            <EmptyState
              titleComponent="h3"
              icon={<TrendingUp sx={{ fontSize: "3rem" }} />}
              title={t("payrollReports.noData")}
              description={t("payrollReports.noDataDescription")}
            />
          ) : (
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mb: 1 }}
              >
                {t("payroll.overview.trendScope", { year: String(trendYear) })}
              </Typography>
              <PayrollTrendChart data={trendItems} />
            </Box>
          )}
        </SectionCard>
        <SectionCard
          title={t("payroll.overview.relatedTitle")}
          subtitle={t("payroll.overview.relatedSubtitle")}
          titleComponent="h2"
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
                          // 6C-B: see isDark above — dark fg must not use the
                          // lifted `primary.main` on this pale tile.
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
      </Box>
    </PageShell>
  );
}
