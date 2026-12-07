import { useMemo } from "react";
import type { JSX } from "react";

import FactCheckIcon from "@mui/icons-material/FactCheck";
import HowToRegIcon from "@mui/icons-material/HowToReg";
import {
  Box,
  Button,
  Grid,
  List,
  ListItem,
  Skeleton,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha, lighten } from "@mui/material/styles";

import { useTranslation } from "../../../../app/i18n";
import { EmptyState, PageError, SectionCard } from "../../../../components";
import { useEvaluationOverviewTranslation } from "../../evaluationOverviewTranslations";
import type { OverviewSummaryDto } from "../../types/overviewSummary.types";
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

export interface EvaluationOverviewSummaryCardProps {
  loading: boolean;
  error: boolean;
  data: OverviewSummaryDto | null;
  onRetry: () => void;
}

export function EvaluationOverviewSummaryCard({
  loading,
  error,
  data,
  onRetry,
}: EvaluationOverviewSummaryCardProps): JSX.Element {
  const { t } = useEvaluationOverviewTranslation();
  const { t: tShared } = useTranslation();
  const theme = useTheme();

  const isEmptySuccess =
    data !== null && data.templateAverages.length === 0;

  const announcement = loading
    ? t("summary.loading")
    : error
      ? t("summary.errorTitle")
      : data === null
        ? t("summary.noData")
        : isEmptySuccess
          ? t("summary.emptyTitle")
          : "";

  const items = useMemo<EvaluationOverviewKpiItem[]>(() => {
    if (!data || data.templateAverages.length === 0) {
      return [];
    }

    const isDark = theme.palette.mode === "dark";
    const accent = (main: string) => (isDark ? lighten(main, 0.3) : main);
    const light = (main: string) => alpha(main, isDark ? 0.18 : 0.12);

    return [
      {
        id: "total-evaluations",
        label: t("summary.totalEvaluations"),
        value: String(data.totalEvaluations),
        icon: <FactCheckIcon fontSize="small" />,
        color: accent(theme.palette.primary.main),
        lightColor: light(theme.palette.primary.main),
      },
      {
        id: "evaluated-employees",
        label: t("summary.evaluatedEmployees"),
        value: String(data.evaluatedEmployees),
        icon: <HowToRegIcon fontSize="small" />,
        color: accent(theme.palette.secondary.main),
        lightColor: light(theme.palette.secondary.main),
      },
    ];
  }, [data, t, theme]);

  return (
    <SectionCard
      titleComponent="h2"
      title={t("summary.sectionTitle")}
      subtitle={t("summary.sectionSubtitle")}
    >
      <Box role="status" aria-live="polite" sx={visuallyHiddenSx}>
        {announcement}
      </Box>
      <Box aria-busy={loading}>
        {loading ? (
          <Grid container spacing={{ xs: 2, sm: 3 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Skeleton variant="rounded" height={96} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Skeleton variant="rounded" height={96} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Skeleton variant="rounded" height={140} />
            </Grid>
          </Grid>
        ) : error ? (
          <PageError
            message={t("summary.errorTitle")}
            action={
              <Button variant="outlined" size="small" onClick={onRetry}>
                {tShared("common.retry")}
              </Button>
            }
          />
        ) : data === null ? (
          null
        ) : isEmptySuccess ? (
          <EmptyState
            title={t("summary.emptyTitle")}
            titleComponent="h3"
            description={t("summary.emptyDescription")}
          />
        ) : (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: { xs: 2, sm: 3 },
            }}
          >
            <EvaluationOverviewKpiGrid
              items={items}
              ariaLabel={t("summary.sectionTitle")}
            />
            <Box>
              <Typography
                component="h3"
                variant="subtitle2"
                sx={{ color: "text.secondary", mb: 1 }}
              >
                {t("summary.templateAveragesTitle")}
              </Typography>
              <List role="list" sx={{ m: 0, p: 0 }}>
                {data.templateAverages.map((entry) => (
                  <ListItem
                    key={entry.templateId}
                    role="listitem"
                    sx={{
                      border: 1,
                      borderColor: "divider",
                      borderRadius: 1,
                      px: 1.5,
                      py: 1,
                      mb: 1,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        width: "100%",
                        alignItems: "baseline",
                        justifyContent: "space-between",
                        gap: 2,
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, color: "text.primary" }}
                      >
                        {entry.templateName ??
                          t("summary.templateFallback", {
                            id: String(entry.templateId),
                          })}
                      </Typography>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "baseline",
                          gap: 1,
                          flexShrink: 0,
                        }}
                      >
                        <Typography variant="body2" color="text.secondary">
                          {t("summary.averageScore")}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 700,
                            color: "text.primary",
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {Number(entry.averageScore).toFixed(2)}
                        </Typography>
                      </Box>
                    </Box>
                  </ListItem>
                ))}
              </List>
            </Box>
          </Box>
        )}
      </Box>
    </SectionCard>
  );
}
