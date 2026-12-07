import { useMemo, useState } from "react";

import Assessment from "@mui/icons-material/Assessment";
import CheckCircle from "@mui/icons-material/CheckCircle";
import EmojiEvents from "@mui/icons-material/EmojiEvents";
import People from "@mui/icons-material/People";
import Star from "@mui/icons-material/Star";
import Warning from "@mui/icons-material/Warning";
import { isAxiosError } from "axios";
import {
  Alert,
  Box,
  Card,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  Typography,
} from "@mui/material";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { AccessDenied, PageHeader, PageShell, SectionCard, TableRegion } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { formatScore } from "../../dashboard/utils/format";
import { useDepartmentLookup } from "../../employee/hooks/useDepartmentLookup";
import { getLocalizedName } from "../../employee/types/employee.types";
import { useLatestClosedEvaluationPeriod } from "../../evaluation-period/hooks/useLatestClosedEvaluationPeriod";
import type { EvaluationPeriodDto } from "../../evaluation-period/types/evaluationPeriod.types";
import { AllEmployeesReport } from "../components/reports/AllEmployeesReport";
import { ClosedPeriodFilters } from "../components/reports/ClosedPeriodFilters";
import { DepartmentReport } from "../components/reports/DepartmentReport";
import { EmployeeHistoryReport } from "../components/reports/EmployeeHistoryReport";
import { EmployeeMonthlyReport } from "../components/reports/EmployeeMonthlyReport";
import { useReportPeriodFilters } from "../hooks/useClosedPeriodScope";
import { useEmployeeEvaluationRanking } from "../hooks/useEmployeeEvaluationRanking";
import { useEmployeeEvaluationStatistics } from "../hooks/useEmployeeEvaluationStatistics";
import TopLowReport from "../topLow/TopLowReport";
import type { TopLowPeriodFilter } from "../topLow/types";
import { EvaluationRankingType } from "../types/employeeEvaluation.types";
import type { EmployeeEvaluationRankingDto } from "../types/employeeEvaluation.types";
import type { ReportPeriodFilterValues } from "../types/employeeEvaluationReports.types";
import { getFinalRateLabel } from "../utils/employeeEvaluationUtils";

const MONTHS = [
  "evaluation.month1", "evaluation.month2", "evaluation.month3",
  "evaluation.month4", "evaluation.month5", "evaluation.month6",
  "evaluation.month7", "evaluation.month8", "evaluation.month9",
  "evaluation.month10", "evaluation.month11", "evaluation.month12",
];

// Same ranking scope as the Dashboard Evaluation section: latest closed
// evaluation period → year/month, top/low N employees, no department grouping.
const RANKING_COUNT = 5;

const RATING_COLORS: Record<number, string> = {
  0: "error.main",
  1: "warning.main",
  2: "info.main",
  3: "primary.main",
  4: "success.main",
};

type AnalyticsState = "loading" | "error" | "empty" | "ready";

function resolveAnalyticsState(input: {
  periodLoading: boolean;
  periodError: boolean;
  periodMissing: boolean;
  loading: boolean;
  error: boolean;
  empty: boolean;
}): AnalyticsState {
  if (input.periodLoading || input.loading) return "loading";
  if (input.periodError || input.error) return "error";
  if (input.periodMissing || input.empty) return "empty";
  return "ready";
}

function derivePeriodScope(
  period: EvaluationPeriodDto | null,
): { year: number; month: number } | null {
  if (!period) return null;

  const source = period.startDate || period.endDate;
  if (!source) return null;

  const [datePart] = source.split("T");
  const [year, month] = datePart.split("-").map(Number);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return null;
  if (month < 1 || month > 12) return null;

  return { year, month };
}

function isNotFoundError(error: Error | null): boolean {
  return isAxiosError(error) && error.response?.status === 404;
}

export function EmployeeEvaluationReportsPage() {
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.view);

  const [activeTab, setActiveTab] = useState(0);

  // ------------------------------------------------------------
  // On-screen analytics scope: same latest-closed period mechanism
  // used by the Dashboard Evaluation section.
  // ------------------------------------------------------------
  const latestClosedQuery = useLatestClosedEvaluationPeriod({ enabled: canView });
  const latestClosedPeriod = latestClosedQuery.data?.data ?? null;
  const periodScope = derivePeriodScope(latestClosedPeriod);
  const periodLoading = latestClosedQuery.isLoading;
  const periodNotFound = isNotFoundError(latestClosedQuery.error);
  const periodError = latestClosedQuery.isError && !periodNotFound;
  const periodMissing =
    !periodLoading &&
    !latestClosedQuery.isError &&
    (latestClosedPeriod === null || periodScope === null);
  const scopeYear = periodScope?.year ?? 0;
  const scopeMonth = periodScope?.month ?? 0;
  const analyticsEnabled = canView && periodScope !== null;

  const statisticsQuery = useEmployeeEvaluationStatistics(scopeYear, scopeMonth, {
    enabled: analyticsEnabled,
  });
  const topRankingQuery = useEmployeeEvaluationRanking(
    {
      type: EvaluationRankingType.Top,
      year: scopeYear,
      month: scopeMonth,
      rankingCount: RANKING_COUNT,
      groupByDepartment: false,
    },
    { enabled: analyticsEnabled },
  );
  const lowRankingQuery = useEmployeeEvaluationRanking(
    {
      type: EvaluationRankingType.Low,
      year: scopeYear,
      month: scopeMonth,
      rankingCount: RANKING_COUNT,
      groupByDepartment: false,
    },
    { enabled: analyticsEnabled },
  );

  const statistics = statisticsQuery.data?.data ?? null;
  const topRanking = topRankingQuery.data?.data ?? [];
  const lowRanking = lowRankingQuery.data?.data ?? [];

  const statisticsState = resolveAnalyticsState({
    periodLoading,
    periodError,
    periodMissing,
    loading: statisticsQuery.isLoading,
    error: statisticsQuery.isError,
    empty: statistics === null,
  });
  const topRankingState = resolveAnalyticsState({
    periodLoading,
    periodError,
    periodMissing,
    loading: topRankingQuery.isLoading,
    error: topRankingQuery.isError,
    empty: topRanking.length === 0,
  });
  const lowRankingState = resolveAnalyticsState({
    periodLoading,
    periodError,
    periodMissing,
    loading: lowRankingQuery.isLoading,
    error: lowRankingQuery.isError,
    empty: lowRanking.length === 0,
  });

  const renderAnalyticsState = (state: Exclude<AnalyticsState, "ready">) =>
    state === "loading" ? (
      <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
        ))}
      </Box>
    ) : state === "error" ? (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{t("dashboard.evaluation.loadError")}</Alert>
      </Box>
    ) : (
      <Box sx={{ p: 3 }}>
        <Alert severity="info">{t("dashboard.evaluation.noData")}</Alert>
      </Box>
    );

  if (!canView) {
    return (
      <PageShell>
        <PageHeader
          title={t("evaluationReports.title")}
          subtitle={t("evaluationReports.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("evaluationReports.title") },
          ]}
        />
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <AccessDenied />
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        title={t("evaluationReports.title")}
        subtitle={t("evaluationReports.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("evaluationReports.title") },
        ]}
      />

      <Box sx={{ mb: 4 }}>
        <SectionCard
          titleComponent="h2"
          title={t("dashboard.evaluation.statisticsTitle")}
          subtitle={
            periodScope
              ? `${t("evaluationReports.period")}: ${t(
                  MONTHS[periodScope.month - 1],
                )} ${periodScope.year}`
              : undefined
          }
          noPadding
          sx={{ mb: 3 }}
        >
          {statisticsState !== "ready" ? (
            renderAnalyticsState(statisticsState)
          ) : (
            <Box sx={{ p: 3 }}>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 3 }}>
                {[
                  { key: "totalEmployees", value: statistics?.totalEmployees, icon: <People fontSize="small" />, color: "primary.main" },
                  { key: "evaluatedEmployees", value: statistics?.evaluatedEmployees, icon: <CheckCircle fontSize="small" />, color: "success.main" },
                  { key: "averageScore", value: formatScore(statistics?.averageScore), icon: <Assessment fontSize="small" />, color: "info.main" },
                  { key: "highestScore", value: formatScore(statistics?.highestScore), icon: <Star fontSize="small" />, color: "warning.main" },
                  { key: "lowestScore", value: formatScore(statistics?.lowestScore), icon: <Warning fontSize="small" />, color: "error.main" },
                ].map((item) => (
                  <Box
                    key={item.key}
                    sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 120 }}
                  >
                    <Box sx={{ color: item.color }}>{item.icon}</Box>
                    <Box>
                      <Typography variant="h5" component="div" sx={{ fontWeight: "bold", lineHeight: 1.2 }}>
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
                <Typography variant="subtitle2" component="div" sx={{ mb: 1.5, fontWeight: "bold" }}>
                  {t("dashboard.evaluation.ratingDistribution")}
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                  {[
                    { key: "excellent", value: statistics?.excellentEmployees, color: "success.main" },
                    { key: "veryGood", value: statistics?.veryGoodEmployees, color: "info.main" },
                    { key: "good", value: statistics?.goodEmployees, color: "primary.main" },
                    { key: "acceptable", value: statistics?.acceptableEmployees, color: "warning.main" },
                    { key: "poor", value: statistics?.poorEmployees, color: "error.main" },
                  ].map((item) => (
                    <Box
                      key={item.key}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        px: 1.5,
                        py: 0.5,
                        bgcolor: "action.hover",
                      }}
                    >
                      <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: item.color }} />
                      <Typography variant="body2" color="text.secondary">
                        {t(`dashboard.evaluation.${item.key}`)}
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                        {item.value}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Box>
          )}
        </SectionCard>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <SectionCard
              titleComponent="h3"
              title={t("dashboard.evaluation.topRanking")}
              noPadding
            >
              {topRankingState !== "ready" ? (
                renderAnalyticsState(topRankingState)
              ) : (
                <RankingTable
                  rows={topRanking}
                  label={t("dashboard.evaluation.topRanking")}
                  variant="top"
                />
              )}
            </SectionCard>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <SectionCard
              titleComponent="h3"
              title={t("dashboard.evaluation.lowRanking")}
              noPadding
            >
              {lowRankingState !== "ready" ? (
                renderAnalyticsState(lowRankingState)
              ) : (
                <RankingTable
                  rows={lowRanking}
                  label={t("dashboard.evaluation.lowRanking")}
                  variant="low"
                />
              )}
            </SectionCard>
          </Grid>
        </Grid>
      </Box>

      <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          aria-label={t("evaluationReports.title")}
          sx={{ borderBottom: 1, borderColor: "divider", px: 2, minHeight: 48 }}
        >
          <Tab id="evaluation-reports-tab-0" label={t("evaluationReports.tabAllEmployees")} sx={{ minHeight: 48, textTransform: "none", fontWeight: 500 }} />
          <Tab id="evaluation-reports-tab-1" label={t("evaluationReports.tabEmployeeHistory")} sx={{ minHeight: 48, textTransform: "none", fontWeight: 500 }} />
          <Tab id="evaluation-reports-tab-2" label={t("evaluationReports.tabEmployeeMonthly")} sx={{ minHeight: 48, textTransform: "none", fontWeight: 500 }} />
          <Tab id="evaluation-reports-tab-3" label={t("evaluationReports.tabDepartment")} sx={{ minHeight: 48, textTransform: "none", fontWeight: 500 }} />
          <Tab id="evaluation-reports-tab-4" label={t("evaluationReports.tabTopLow")} sx={{ minHeight: 48, textTransform: "none", fontWeight: 500 }} />
        </Tabs>

        <Box
          role="tabpanel"
          id="evaluation-reports-panel-0"
          aria-labelledby="evaluation-reports-tab-0"
          tabIndex={activeTab === 0 ? 0 : -1}
          sx={{ p: 3, display: activeTab === 0 ? "block" : "none" }}
          aria-hidden={activeTab !== 0}
        >
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("evaluationReports.allEmployeesDescription")}
          </Typography>
          <AllEmployeesReport />
        </Box>

        <Box
          role="tabpanel"
          id="evaluation-reports-panel-1"
          aria-labelledby="evaluation-reports-tab-1"
          tabIndex={activeTab === 1 ? 0 : -1}
          sx={{ p: 3, display: activeTab === 1 ? "block" : "none" }}
          aria-hidden={activeTab !== 1}
        >
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("evaluationReports.employeeHistoryDescription")}
          </Typography>
          <EmployeeHistoryReport />
        </Box>

        <Box
          role="tabpanel"
          id="evaluation-reports-panel-2"
          aria-labelledby="evaluation-reports-tab-2"
          tabIndex={activeTab === 2 ? 0 : -1}
          sx={{ p: 3, display: activeTab === 2 ? "block" : "none" }}
          aria-hidden={activeTab !== 2}
        >
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("evaluationReports.employeeMonthlyDescription")}
          </Typography>
          <EmployeeMonthlyReport />
        </Box>

        <Box
          role="tabpanel"
          id="evaluation-reports-panel-3"
          aria-labelledby="evaluation-reports-tab-3"
          tabIndex={activeTab === 3 ? 0 : -1}
          sx={{ p: 3, display: activeTab === 3 ? "block" : "none" }}
          aria-hidden={activeTab !== 3}
        >
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("evaluationReports.departmentDescription")}
          </Typography>
          <DepartmentReport />
        </Box>

        <Box
          role="tabpanel"
          id="evaluation-reports-panel-4"
          aria-labelledby="evaluation-reports-tab-4"
          tabIndex={activeTab === 4 ? 0 : -1}
          sx={{ p: 3, display: activeTab === 4 ? "block" : "none" }}
          aria-hidden={activeTab !== 4}
        >
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("evaluationReports.topLowDescription")}
          </Typography>
          <TopLowTabContent />
        </Box>
      </Card>
    </PageShell>
  );
}

type TopLowDraft = ReportPeriodFilterValues & {
  departmentId?: number;
};

// Fifth-tab host: owns the closed-period + department filters for the
// self-contained TopLowReport (which has no filter UI of its own) and feeds
// them through its approved props. Same draft/applied pattern as the other
// four report tabs.
function TopLowTabContent() {
  const { t } = useTranslation();

  const { data: departmentLookupData } = useDepartmentLookup();
  const departments = useMemo(
    () => departmentLookupData?.data ?? [],
    [departmentLookupData],
  );

  const { draft, applied, isDirty, updateDraft, apply, scope } =
    useReportPeriodFilters<TopLowDraft>();

  const selectionValid = scope.isValidSelection(applied);

  const appliedPeriod: TopLowPeriodFilter | null = selectionValid
    ? {
        period: applied.period,
        year: applied.year,
        month: applied.month,
        quarter: applied.quarter,
        halfYear: applied.halfYear,
      }
    : null;

  return (
    <Box>
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3, mb: 2 }}
      >
        <ClosedPeriodFilters
          values={draft}
          scope={scope}
          onChange={(patch) => updateDraft(patch)}
          apply={{ onApply: apply, dirty: isDirty }}
          extra={
            <FormControl
              size="small"
              sx={{ minWidth: 180 }}
              disabled={scope.loading}
            >
              <InputLabel>{t("evaluation.department")}</InputLabel>
              <Select
                value={draft.departmentId ? String(draft.departmentId) : ""}
                label={t("evaluation.department")}
                onChange={(event) =>
                  updateDraft({
                    departmentId: event.target.value
                      ? Number(event.target.value)
                      : undefined,
                  })
                }
                sx={{ backgroundColor: "background.default" }}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                {departments.map((dept) => (
                  <MenuItem key={dept.value} value={dept.value}>
                    {dept.text}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          }
        />
      </Card>

      <TopLowReport
        appliedPeriod={appliedPeriod}
        appliedDepartmentId={applied.departmentId ?? null}
      />
    </Box>
  );
}

interface RankingTableProps {
  rows: EmployeeEvaluationRankingDto[];
  label: string;
  variant: "top" | "low";
}

function RankingTable({ rows, label, variant }: RankingTableProps) {
  const { t, language } = useTranslation();

  return (
    <TableRegion label={label}>
      <Table size="small" aria-label={label}>
        <TableHead>
          <TableRow>
            <TableCell scope="col">{t("dashboard.evaluation.rank")}</TableCell>
            <TableCell scope="col">{t("dashboard.evaluation.employee")}</TableCell>
            <TableCell scope="col">{t("dashboard.evaluation.department")}</TableCell>
            <TableCell scope="col" align="right">{t("evaluationReports.totalScore")}</TableCell>
            <TableCell scope="col" align="right">{t("evaluationReports.finalRate")}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((emp) => (
            <TableRow key={emp.employeeId}>
              <TableCell>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  {variant === "top" ? (
                    <EmojiEvents fontSize="small" sx={{ color: "warning.main" }} />
                  ) : (
                    <Warning fontSize="small" sx={{ color: "error.main" }} />
                  )}
                  <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                    #{emp.rank}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell>
                <Typography variant="body2">{emp.employeeName}</Typography>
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
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: "bold",
                    ...(variant === "low" ? { color: "error.main" } : {}),
                  }}
                >
                  {formatScore(emp.totalScore)}
                </Typography>
              </TableCell>
              <TableCell align="right">
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: "bold",
                    color: RATING_COLORS[emp.finalRate] ?? "text.primary",
                  }}
                >
                  {t(getFinalRateLabel(emp.finalRate))}
                </Typography>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableRegion>
  );
}
