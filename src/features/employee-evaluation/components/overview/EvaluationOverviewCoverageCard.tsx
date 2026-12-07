import { useMemo } from "react";
import type { JSX } from "react";

import AssignmentIcon from "@mui/icons-material/Assignment";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import GroupsIcon from "@mui/icons-material/Groups";
import HowToRegIcon from "@mui/icons-material/HowToReg";
import PercentIcon from "@mui/icons-material/Percent";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import {
  Alert,
  Box,
  Button,
  Grid,
  Skeleton,
  useTheme,
} from "@mui/material";
import { alpha, lighten } from "@mui/material/styles";

import { useTranslation } from "../../../../app/i18n";
import { EmptyState, PageError, SectionCard } from "../../../../components";
import { useEvaluationOverviewTranslation } from "../../evaluationOverviewTranslations";
import type { OverviewCoverageDto } from "../../types/overviewCoverage.types";
import {
  EvaluationOverviewKpiGrid,
  type EvaluationOverviewKpiItem,
} from "./EvaluationOverviewKpiGrid";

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

export interface EvaluationOverviewCoverageCardProps {
  loading: boolean;
  forbidden: boolean;
  error: boolean;
  data: OverviewCoverageDto | null;
  onRetry: () => void;
}

export function EvaluationOverviewCoverageCard({
  loading,
  forbidden,
  error,
  data,
  onRetry,
}: EvaluationOverviewCoverageCardProps): JSX.Element {
  const { t } = useEvaluationOverviewTranslation();
  const { t: tShared } = useTranslation();
  const theme = useTheme();

  const announcement = loading
    ? t("coverage.loading")
    : forbidden
      ? t("coverage.forbiddenTitle")
      : error
        ? t("coverage.errorTitle")
        : data
          ? ""
          : t("coverage.emptyTitle");

  const items = useMemo<EvaluationOverviewKpiItem[]>(() => {
    if (!data) {
      return [];
    }

    const isDark = theme.palette.mode === "dark";
    const accent = (main: string) => (isDark ? lighten(main, 0.3) : main);
    const light = (main: string) => alpha(main, isDark ? 0.18 : 0.12);

    const completionRate = data.completionRate;
    const rateUnavailable =
      completionRate === null || completionRate === undefined;

    return [
      {
        id: "eligible-employees",
        label: t("coverage.eligibleEmployees"),
        value: String(data.eligibleEmployees),
        icon: <GroupsIcon fontSize="small" />,
        color: accent(theme.palette.primary.main),
        lightColor: light(theme.palette.primary.main),
      },
      {
        id: "closed-periods-in-scope",
        label: t("coverage.closedPeriodsInScope"),
        value: String(data.closedPeriodsInScope),
        icon: <EventAvailableIcon fontSize="small" />,
        color: accent(theme.palette.info.main),
        lightColor: light(theme.palette.info.main),
      },
      {
        id: "opportunities",
        label: t("coverage.opportunities"),
        value: String(data.opportunities),
        icon: <AssignmentIcon fontSize="small" />,
        color: accent(theme.palette.secondary.main),
        lightColor: light(theme.palette.secondary.main),
      },
      {
        id: "covered-opportunities",
        label: t("coverage.coveredOpportunities"),
        value: String(data.coveredOpportunities),
        icon: <TaskAltIcon fontSize="small" />,
        color: accent(theme.palette.success.main),
        lightColor: light(theme.palette.success.main),
      },
      {
        id: "completion-rate",
        label: t("coverage.completionRate"),
        value: rateUnavailable
          ? t("coverage.rateUnavailable")
          : `${completionRate}%`,
        caption: rateUnavailable
          ? t("coverage.rateUnavailableCaption")
          : undefined,
        icon: <PercentIcon fontSize="small" />,
        color: accent(theme.palette.warning.main),
        lightColor: light(theme.palette.warning.main),
      },
      {
        id: "unique-employees-evaluated",
        label: t("coverage.uniqueEmployeesEvaluated"),
        value: String(data.uniqueEmployeesEvaluated),
        icon: <HowToRegIcon fontSize="small" />,
        color: accent(theme.palette.text.secondary),
        lightColor: light(theme.palette.text.secondary),
      },
    ];
  }, [data, t, theme]);

  return (
    <SectionCard
      titleComponent="h2"
      title={t("coverage.sectionTitle")}
      subtitle={t("coverage.sectionSubtitle")}
    >
      <Box role="status" aria-live="polite" sx={visuallyHiddenSx}>
        {announcement}
      </Box>
      <Box aria-busy={loading}>
        {loading ? (
          <Grid container spacing={{ xs: 2, sm: 3 }}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <Skeleton variant="rounded" height={96} />
              </Grid>
            ))}
          </Grid>
        ) : forbidden ? (
          <PageError message={t("coverage.forbiddenTitle")} />
        ) : error && !data ? (
          <PageError
            message={t("coverage.errorTitle")}
            action={
              <Button variant="outlined" size="small" onClick={onRetry}>
                {tShared("common.retry")}
              </Button>
            }
          />
        ) : data ? (
          <>
            {error && (
              <Alert
                severity="error"
                sx={{ mb: 2 }}
                action={
                  <Button size="small" onClick={onRetry}>
                    {tShared("common.retry")}
                  </Button>
                }
              >
                {t("coverage.errorTitle")}
              </Alert>
            )}
            <EvaluationOverviewKpiGrid
              items={items}
              ariaLabel={t("coverage.sectionTitle")}
            />
          </>
        ) : (
          <EmptyState
            title={t("coverage.emptyTitle")}
            titleComponent="h3"
            description={t("coverage.emptyDescription")}
          />
        )}
      </Box>
    </SectionCard>
  );
}
