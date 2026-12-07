import { useMemo } from "react";

import { isAxiosError } from "axios";
import { Box, Button, Skeleton, Typography } from "@mui/material";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDate, useTranslation } from "../../../app/i18n";
import { typeScale } from "../../../app/theme/tokens";
import {
  AccessDeniedCard,
  EmptyState,
  PageError,
  PageHeader,
  PageShell,
  SectionCard,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { EVALUATION_PERIOD_STATUS_KEYS } from "../../evaluation-period/constants/evaluationPeriodConstants";
import { useLatestClosedEvaluationPeriod } from "../../evaluation-period/hooks/useLatestClosedEvaluationPeriod";
import {
  EvaluationOverviewCoverageCard,
  EvaluationOverviewDistributionCard,
  EvaluationOverviewSummaryCard,
  EvaluationOverviewTopLowCard,
} from "../components/overview";
import { EvaluationOverviewDepartmentSummaryCard } from "../components/overview/EvaluationOverviewDepartmentSummaryCard";
import { EvaluationOverviewPeriodComparisonCard } from "../components/overview/EvaluationOverviewPeriodComparisonCard";
import { EvaluationOverviewTrendCard } from "../components/overview/EvaluationOverviewTrendCard";
import { useEvaluationOverviewTranslation } from "../evaluationOverviewTranslations";
import { useOverviewCoverage } from "../hooks/useOverviewCoverage";
import { useOverviewDepartmentSummary } from "../hooks/useOverviewDepartmentSummary";
import { useOverviewDistribution } from "../hooks/useOverviewDistribution";
import { useOverviewPeriodComparison } from "../hooks/useOverviewPeriodComparison";
import { useOverviewSummary } from "../hooks/useOverviewSummary";
import { useOverviewTrend } from "../hooks/useOverviewTrend";
import { EvaluationReportPeriod } from "../types/employeeEvaluation.types";
import type { OverviewCoverageFilterDto } from "../types/overviewCoverage.types";
import type { OverviewDepartmentSummaryFilterDto } from "../types/overviewDepartmentSummary.types";
import type { OverviewDistributionFilterDto } from "../types/overviewDistribution.types";
import type { PeriodComparisonFilterDto } from "../types/overviewPeriodComparison.types";
import type { OverviewSummaryFilterDto } from "../types/overviewSummary.types";
import type { OverviewTrendFilterDto } from "../types/overviewTrend.types";

const visuallyHiddenSx = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
} as const;

export function EmployeeEvaluationOverviewPage() {
  const { t } = useEvaluationOverviewTranslation();
  const { t: tShared } = useTranslation();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.view);

  const latestClosedQuery = useLatestClosedEvaluationPeriod({ enabled: canView });
  const period = latestClosedQuery.data?.data ?? null;
  const periodNotFound =
    isAxiosError(latestClosedQuery.error) &&
    latestClosedQuery.error.response?.status === 404;
  const scopeLoading = latestClosedQuery.isLoading;
  const scopeError = latestClosedQuery.isError && !periodNotFound;
  const scopeNoPeriod =
    periodNotFound || (!latestClosedQuery.isError && period === null);
  const scopeInvalidDates =
    !scopeLoading &&
    !latestClosedQuery.isError &&
    period !== null &&
    (!period.startDate || !period.endDate);
  const scopeEmpty = !scopeLoading && scopeNoPeriod;
  const scopeAnnouncement = scopeLoading
    ? t("scope.loading")
    : scopeError
      ? ""
      : scopeInvalidDates
        ? ""
        : scopeNoPeriod
          ? t("scope.emptyTitle")
          : period !== null
            ? `${t("scope.period")}: ${period.name}`
            : "";

  const coverageYearMonth = useMemo(() => {
    if (!period) {
      return null;
    }
    const source = period.endDate || period.startDate;
    if (!source) {
      return null;
    }
    const [datePart] = source.split("T");
    const [yearRaw, monthRaw] = datePart.split("-");
    const year = Number(yearRaw);
    const month = Number(monthRaw);
    if (
      !Number.isInteger(year) ||
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12
    ) {
      return null;
    }
    return { year, month };
  }, [period]);

  const coverageFilter = useMemo<OverviewCoverageFilterDto>(
    () =>
      coverageYearMonth
        ? {
            year: coverageYearMonth.year,
            period: EvaluationReportPeriod.Monthly,
            month: coverageYearMonth.month,
          }
        : { year: 0, period: EvaluationReportPeriod.Monthly },
    [coverageYearMonth],
  );

  const coverageReady =
    canView && !scopeLoading && !scopeInvalidDates && coverageYearMonth !== null;
  const coverageQuery = useOverviewCoverage(coverageFilter, {
    enabled: coverageReady,
  });

  const coverageForbidden =
    coverageReady &&
    coverageQuery.isError &&
    isAxiosError(coverageQuery.error) &&
    coverageQuery.error.response?.status === 403;
  const coverageError = coverageReady && coverageQuery.isError && !coverageForbidden;
  const coverageLoading =
    scopeLoading || (coverageReady && coverageQuery.isLoading);
  const coverageData = coverageReady
    ? (coverageQuery.data?.data ?? null)
    : null;

  const summaryFilter = useMemo<OverviewSummaryFilterDto>(
    () =>
      coverageYearMonth
        ? {
            year: coverageYearMonth.year,
            period: EvaluationReportPeriod.Monthly,
            month: coverageYearMonth.month,
          }
        : { year: 0, period: EvaluationReportPeriod.Monthly },
    [coverageYearMonth],
  );

  const summaryReady =
    canView && !scopeLoading && !scopeInvalidDates && coverageYearMonth !== null;
  const summaryQuery = useOverviewSummary(summaryFilter, {
    enabled: summaryReady,
  });

  const summaryError = summaryReady && summaryQuery.isError;
  const summaryLoading =
    scopeLoading || (summaryReady && summaryQuery.isLoading);
  const summaryData = summaryReady
    ? (summaryQuery.data?.data ?? null)
    : null;

  const distributionFilter = useMemo<OverviewDistributionFilterDto>(
    () =>
      coverageYearMonth
        ? {
            year: coverageYearMonth.year,
            period: EvaluationReportPeriod.Monthly,
            month: coverageYearMonth.month,
          }
        : { year: 0, period: EvaluationReportPeriod.Monthly },
    [coverageYearMonth],
  );

  const distributionReady =
    canView && !scopeLoading && !scopeInvalidDates && coverageYearMonth !== null;
  const distributionQuery = useOverviewDistribution(distributionFilter, {
    enabled: distributionReady,
  });

  const distributionError =
    distributionReady && distributionQuery.isError;
  const distributionLoading =
    scopeLoading || (distributionReady && distributionQuery.isLoading);
  const distributionData = distributionReady
    ? (distributionQuery.data?.data ?? null)
    : null;

  const departmentSummaryFilter = useMemo<OverviewDepartmentSummaryFilterDto>(
    () =>
      coverageYearMonth
        ? {
            year: coverageYearMonth.year,
            period: EvaluationReportPeriod.Monthly,
            month: coverageYearMonth.month,
          }
        : { year: 0, period: EvaluationReportPeriod.Monthly },
    [coverageYearMonth],
  );

  const departmentSummaryReady =
    canView && !scopeLoading && !scopeInvalidDates && coverageYearMonth !== null;
  const departmentSummaryQuery = useOverviewDepartmentSummary(
    departmentSummaryFilter,
    {
      enabled: departmentSummaryReady,
    },
  );

  const departmentSummaryError =
    departmentSummaryReady && departmentSummaryQuery.isError;
  const departmentSummaryLoading =
    scopeLoading || (departmentSummaryReady && departmentSummaryQuery.isLoading);
  const departmentSummaryData = departmentSummaryReady
    ? (departmentSummaryQuery.data?.data ?? null)
    : null;

  const trendFilter = useMemo<OverviewTrendFilterDto>(
    () =>
      coverageYearMonth
        ? {
            year: coverageYearMonth.year,
            period: EvaluationReportPeriod.Monthly,
            month: coverageYearMonth.month,
          }
        : { year: 0, period: EvaluationReportPeriod.Monthly },
    [coverageYearMonth],
  );

  const trendReady =
    canView && !scopeLoading && !scopeInvalidDates && coverageYearMonth !== null;
  const trendQuery = useOverviewTrend(trendFilter, {
    enabled: trendReady,
  });

  const trendForbidden =
    trendReady &&
    trendQuery.isError &&
    isAxiosError(trendQuery.error) &&
    trendQuery.error.response?.status === 403;
  const trendError = trendReady && trendQuery.isError && !trendForbidden;
  const trendLoading =
    scopeLoading || (trendReady && trendQuery.isLoading);
  const trendData = trendReady
    ? (trendQuery.data?.data ?? null)
    : null;

  const periodComparisonFilter = useMemo<PeriodComparisonFilterDto>(
    () =>
      coverageYearMonth
        ? {
            year: coverageYearMonth.year,
            period: EvaluationReportPeriod.Monthly,
            month: coverageYearMonth.month,
          }
        : { year: 0, period: EvaluationReportPeriod.Monthly },
    [coverageYearMonth],
  );

  const periodComparisonReady =
    canView && !scopeLoading && !scopeInvalidDates && coverageYearMonth !== null;
  const periodComparisonQuery = useOverviewPeriodComparison(
    periodComparisonFilter,
    {
      enabled: periodComparisonReady,
    },
  );

  const periodComparisonError =
    periodComparisonReady && periodComparisonQuery.isError;
  const periodComparisonLoading =
    scopeLoading || (periodComparisonReady && periodComparisonQuery.isLoading);
  const periodComparisonData = periodComparisonReady
    ? (periodComparisonQuery.data?.data ?? null)
    : null;

  if (!canView) {
    return (
      <PageShell>
        <PageHeader
          title={t("page.title")}
          subtitle={t("page.subtitle")}
          breadcrumbs={[
            { label: tShared("common.home"), to: "/dashboard" },
            { label: t("page.title") },
          ]}
          breadcrumbsLabel={t("page.breadcrumbLabel")}
        />
        <AccessDeniedCard />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        title={t("page.title")}
        subtitle={t("page.subtitle")}
        breadcrumbs={[
          { label: tShared("common.home"), to: "/dashboard" },
          { label: t("page.title") },
        ]}
        breadcrumbsLabel={t("page.breadcrumbLabel")}
      />

      <Box sx={{ mb: 4 }}>
        <SectionCard titleComponent="h2" title={t("scope.title")} sx={{ mb: 3 }}>
          <Box role="status" aria-live="polite" sx={visuallyHiddenSx}>
            {scopeAnnouncement}
          </Box>
          <Box aria-busy={scopeLoading}>
          {scopeLoading ? (
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {t("scope.loading")}
              </Typography>
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} variant="text" height={28} sx={{ mb: 1 }} />
              ))}
            </Box>
          ) : scopeError ? (
            <PageError
              message={t("scope.errorTitle")}
              action={
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    latestClosedQuery.refetch();
                  }}
                >
                  {tShared("common.retry")}
                </Button>
              }
            />
          ) : scopeInvalidDates ? (
            <PageError
              message={t("scope.invalidDates")}
              action={
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    latestClosedQuery.refetch();
                  }}
                >
                  {tShared("common.retry")}
                </Button>
              }
            />
          ) : scopeEmpty || period === null ? (
            <EmptyState
              title={t("scope.emptyTitle")}
              titleComponent="h3"
              description={t("scope.emptyDescription")}
            />
          ) : (
            <Box
              component="dl"
              sx={{ display: "flex", flexDirection: "column", gap: 1.5, m: 0 }}
            >
              {[
                { key: "period", label: t("scope.period"), value: period.name },
                {
                  key: "dates",
                  label: t("scope.dates"),
                  value: `${formatDate(period.startDate)} – ${formatDate(period.endDate)}`,
                },
                {
                  key: "status",
                  label: t("scope.status"),
                  value:
                    period.status != null && EVALUATION_PERIOD_STATUS_KEYS[period.status]
                      ? tShared(EVALUATION_PERIOD_STATUS_KEYS[period.status])
                      : t("scope.closed"),
                },
              ].map((row) => (
                <Box
                  key={row.key}
                  component="div"
                  sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "baseline" }}
                >
                  <Typography
                    component="dt"
                    variant="subtitle2"
                    sx={{ color: "text.secondary", minWidth: 140 }}
                  >
                    {row.label}
                  </Typography>
                  <Typography
                    component="dd"
                    variant="body2"
                    sx={{ m: 0, fontWeight: typeScale.label.fontWeight }}
                  >
                    {row.value}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
          </Box>
        </SectionCard>

        <EvaluationOverviewCoverageCard
          loading={coverageLoading}
          forbidden={coverageForbidden}
          error={coverageError}
          data={coverageData}
          onRetry={() => {
            coverageQuery.refetch();
          }}
        />

        <EvaluationOverviewSummaryCard
          loading={summaryLoading}
          error={summaryError}
          data={summaryData}
          onRetry={() => {
            summaryQuery.refetch();
          }}
        />

        <EvaluationOverviewDistributionCard
          loading={distributionLoading}
          error={distributionError}
          data={distributionData}
          onRetry={() => {
            distributionQuery.refetch();
          }}
        />

        <EvaluationOverviewDepartmentSummaryCard
          loading={departmentSummaryLoading}
          error={departmentSummaryError}
          data={departmentSummaryData}
          onRetry={() => {
            departmentSummaryQuery.refetch();
          }}
        />

        <EvaluationOverviewTrendCard
          loading={trendLoading}
          forbidden={trendForbidden}
          error={trendError}
          data={trendData}
          onRetry={() => {
            trendQuery.refetch();
          }}
        />

        <EvaluationOverviewPeriodComparisonCard
          loading={periodComparisonLoading}
          error={periodComparisonError}
          data={periodComparisonData}
          onRetry={() => {
            periodComparisonQuery.refetch();
          }}
        />

        <EvaluationOverviewTopLowCard
          scope={coverageYearMonth}
          enabled={canView && !scopeInvalidDates}
          loading={scopeLoading}
        />
      </Box>
    </PageShell>
  );
}
