import type { JSX } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";

import { useTranslation } from "../../../../app/i18n";
import { EmptyState, PageError, SectionCard } from "../../../../components";
import { usePeriodComparisonTranslation } from "../../periodComparisonTranslations";
import type {
  PeriodComparisonDto,
  PeriodComparisonTemplateDto,
  PeriodComparisonTemplatePeriodDto,
} from "../../types/overviewPeriodComparison.types";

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

// =========================================================
// Period Comparison (PC) card — F-PC.4 / F-PC.5 / F-PC.6
// Contract presentation rules (F-PC.1):
//   - rows keep the backend's template order (no client sort,
//     no cross-template aggregation);
//   - a null average renders "—" (never a fabricated 0) while
//     a truthful computed 0 renders "0.00";
//   - a null side / null comparison renders "—" (no delta,
//     no improvement/decline assessment);
//   - deltas carry an explicit +/- sign in the text (never
//     color alone) and a caption explains the sign;
//   - previousPeriod === null shows the explicit no-previous
//     state; the approved T4 fallback may display the current
//     period's count, clearly identified as presentation-only;
//   - a soft-deleted template keeps its name + "Deleted" badge.
// =========================================================

export interface EvaluationOverviewPeriodComparisonCardProps {
  loading: boolean;
  error: boolean;
  data: PeriodComparisonDto | null;
  onRetry: () => void;
}

function formatAverage(value: number | null): string {
  if (value === null || value === undefined) {
    return "—";
  }
  return Number(value).toFixed(2);
}

function sideAverage(
  side: PeriodComparisonTemplatePeriodDto | null,
): string {
  if (!side) {
    return "—";
  }
  return formatAverage(side.average);
}

function sideCount(
  side: PeriodComparisonTemplatePeriodDto | null,
): string {
  if (!side) {
    return "—";
  }
  return String(side.count);
}

function formatDelta(value: number | null, suffix = ""): string {
  if (value === null || value === undefined) {
    return "—";
  }
  const numeric = Number(value);
  const magnitude = Math.abs(numeric).toFixed(2);
  const sign = numeric > 0 ? "+" : numeric < 0 ? "-" : "";
  return `${sign}${magnitude}${suffix}`;
}

function TemplateComparisonRow({
  template,
  previousCountFallback,
}: {
  template: PeriodComparisonTemplateDto;
  previousCountFallback: boolean;
}): JSX.Element {
  const { t } = usePeriodComparisonTranslation();
  const theme = useTheme();

  const deltaColor = (value: number | null): string | undefined => {
    if (value === null || value === undefined || value === 0) {
      return undefined;
    }
    return value > 0
      ? theme.palette.success.main
      : theme.palette.error.main;
  };

  const points = template.comparison?.deltaPoints ?? null;
  const percent = template.comparison?.deltaPercent ?? null;

  return (
    <TableRow>
      <TableCell component="th" scope="row">
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 1,
          }}
        >
          <span>
            {template.templateName ?? `#${template.templateId}`}
          </span>
          {template.templateIsDeleted && (
            <Chip
              size="small"
              variant="outlined"
              label={t("deletedBadge")}
            />
          )}
        </Box>
      </TableCell>
      <TableCell align="right">
        {sideAverage(template.currentPeriod)}
      </TableCell>
      <TableCell align="right">
        {sideCount(template.currentPeriod)}
      </TableCell>
      <TableCell align="right">
        {sideAverage(template.previousPeriod)}
      </TableCell>
      <TableCell align="right">
        {previousCountFallback
          ? sideCount(template.currentPeriod)
          : sideCount(template.previousPeriod)}
      </TableCell>
      <TableCell align="right">
        <Box
          component="span"
          sx={{ color: deltaColor(points), fontWeight: 600 }}
        >
          {formatDelta(points)}
        </Box>
      </TableCell>
      <TableCell align="right">
        <Box
          component="span"
          sx={{ color: deltaColor(percent), fontWeight: 600 }}
        >
          {formatDelta(percent, "%")}
        </Box>
      </TableCell>
    </TableRow>
  );
}

export function EvaluationOverviewPeriodComparisonCard({
  loading,
  error,
  data,
  onRetry,
}: EvaluationOverviewPeriodComparisonCardProps): JSX.Element {
  const { t } = usePeriodComparisonTranslation();
  const { t: tShared } = useTranslation();

  const isEmptySuccess = data !== null && data.templates.length === 0;

  const announcement = loading
    ? t("loading")
    : error
      ? t("errorTitle")
      : data === null || isEmptySuccess
        ? t("emptyTitle")
        : "";

  return (
    <SectionCard
      titleComponent="h2"
      title={t("sectionTitle")}
      subtitle={t("sectionSubtitle")}
    >
      <Box role="status" aria-live="polite" sx={visuallyHiddenSx}>
        {announcement}
      </Box>
      <Box aria-busy={loading}>
        {loading ? (
          <Skeleton variant="rounded" height={220} />
        ) : error ? (
          <PageError
            message={t("errorTitle")}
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
            title={t("emptyTitle")}
            titleComponent="h3"
            description={t("emptyDescription")}
          />
        ) : (
          <>
            {data.previousPeriod === null ? (
              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="subtitle2">
                  {t("noPreviousTitle")}
                </Typography>
                <Typography variant="body2">
                  {t("noPreviousDescription")}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ display: "block", mt: 1 }}
                >
                  {t("fallbackCountNote")}
                </Typography>
              </Alert>
            ) : (
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: { xs: 1, sm: 3 },
                  mb: 2,
                }}
              >
                <Box>
                  <Typography
                    variant="overline"
                    sx={{ display: "block", lineHeight: 1.4 }}
                  >
                    {t("currentPeriodLabel")}
                  </Typography>
                  <Typography variant="body2">
                    {data.currentPeriod.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {data.currentPeriod.startDate}
                  </Typography>
                </Box>
                <Box>
                  <Typography
                    variant="overline"
                    sx={{ display: "block", lineHeight: 1.4 }}
                  >
                    {t("previousPeriodLabel")}
                  </Typography>
                  <Typography variant="body2">
                    {data.previousPeriod?.label ?? t("unavailable")}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {data.previousPeriod?.startDate ?? ""}
                  </Typography>
                </Box>
              </Box>
            )}
            <Box sx={{ overflowX: "auto" }}>
              <Table
                size="small"
                aria-label={t("sectionTitle")}
                sx={{ minWidth: 760 }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell scope="col">
                      {t("templateLabel")}
                    </TableCell>
                    <TableCell scope="col" align="right">
                      {t("currentAverageLabel")}
                    </TableCell>
                    <TableCell scope="col" align="right">
                      {t("currentCountLabel")}
                    </TableCell>
                    <TableCell scope="col" align="right">
                      {t("prevAverageLabel")}
                    </TableCell>
                    <TableCell scope="col" align="right">
                      {t("prevCountLabel")}
                    </TableCell>
                    <TableCell scope="col" align="right">
                      {t("deltaPointsLabel")}
                    </TableCell>
                    <TableCell scope="col" align="right">
                      {t("deltaPercentLabel")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.templates.map((template) => (
                    <TemplateComparisonRow
                      key={template.templateId}
                      template={template}
                      previousCountFallback={
                        data.previousPeriod === null
                      }
                    />
                  ))}
                </TableBody>
              </Table>
            </Box>
            {data.previousPeriod !== null && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mt: 1 }}
              >
                {t("deltaSignNote")}
              </Typography>
            )}
          </>
        )}
      </Box>
    </SectionCard>
  );
}
