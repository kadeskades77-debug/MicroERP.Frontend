import type { JSX } from "react";
import { useState } from "react";

import {
  Box,
  Button,
  Divider,
  FormControl,
  MenuItem,
  Select,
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
import { useEvaluationOverviewTranslation } from "../../evaluationOverviewTranslations";
import { useOverviewTopLow } from "../../hooks/useOverviewTopLow";
import {
  EvaluationRankingType,
  EvaluationReportPeriod,
} from "../../types/employeeEvaluation.types";
import type { OverviewTopLowScope } from "../../types/overviewTopLow.types";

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

// PV4: per-section count control, range 1–5, default 5.
const COUNT_OPTIONS = [1, 2, 3, 4, 5] as const;
const DEFAULT_COUNT = 5;

const SKELETON_ROWS = [0, 1, 2, 3, 4];

interface RankingSectionProps {
  title: string;
  type: EvaluationRankingType;
  scope: { year: number; month: number };
}

/**
 * One ranking list (Top or Low): owns its PV4 count state (1–5,
 * default 5) and its own Overview Top/Low query — the two sections
 * fetch independently.
 */
function RankingSection({
  title,
  type,
  scope,
}: RankingSectionProps): JSX.Element {
  const { t, language } = useEvaluationOverviewTranslation();
  const { t: tShared } = useTranslation();
  const [count, setCount] = useState<number>(DEFAULT_COUNT);

  const query = useOverviewTopLow(
    {
      period: EvaluationReportPeriod.Monthly,
      year: scope.year,
      month: scope.month,
      count,
      type,
    },
    { enabled: true },
  );

  const loading = query.isPending;
  const items = query.data?.data ?? [];

  const announcement = loading
    ? t("topLow.loading")
    : query.isError
      ? t("topLow.errorTitle")
      : items.length === 0
        ? t("topLow.emptyTitle")
        : "";

  return (
    <Box
      component="section"
      aria-label={title}
      sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Typography component="h3" variant="subtitle1">
          {title}
        </Typography>
        <FormControl size="small" sx={{ minWidth: 88 }}>
          <Select
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
            aria-label={`${title} — ${t("topLow.countLabel")}`}
          >
            {COUNT_OPTIONS.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Box role="status" aria-live="polite" sx={visuallyHiddenSx}>
        {announcement}
      </Box>

      <Box aria-busy={loading}>
        {loading ? (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {SKELETON_ROWS.map((row) => (
              <Skeleton key={row} variant="rounded" height={36} />
            ))}
          </Box>
        ) : query.isError ? (
          <PageError
            message={t("topLow.errorTitle")}
            action={
              <Button
                variant="outlined"
                size="small"
                onClick={() => void query.refetch()}
              >
                {tShared("common.retry")}
              </Button>
            }
          />
        ) : items.length === 0 ? (
          <EmptyState
            title={t("topLow.emptyTitle")}
            titleComponent="h3"
            description={t("topLow.emptyDescription")}
          />
        ) : (
          <Table size="small" aria-label={title}>
            <TableHead>
              <TableRow>
                <TableCell scope="col">{t("topLow.rankLabel")}</TableCell>
                <TableCell scope="col">{t("topLow.nameLabel")}</TableCell>
                <TableCell scope="col">
                  {t("topLow.departmentLabel")}
                </TableCell>
                <TableCell scope="col" align="right">
                  {t("topLow.scoreLabel")}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.employeeId}>
                  <TableCell component="th" scope="row">
                    {item.rank}
                  </TableCell>
                  <TableCell>{item.employeeName}</TableCell>
                  <TableCell>
                    {language === "ar"
                      ? item.departmentNameAr || item.departmentName
                      : item.departmentName}
                  </TableCell>
                  <TableCell align="right">
                    {Number(item.score).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Box>
    </Box>
  );
}

export interface EvaluationOverviewTopLowCardProps {
  scope: OverviewTopLowScope;
  enabled: boolean;
  /** True while the page's closed-period scope is still resolving. */
  loading?: boolean;
}

/**
 * Group 5: Overview Top/Low widget. ONE SectionCard with two
 * independent ranking sections (Top / Low), each fetching the
 * existing `/top-low/ranking` endpoint for the latest-closed-period
 * scope (D1: legacy endpoint reused as-is, no departmentId).
 */
export function EvaluationOverviewTopLowCard({
  scope,
  enabled,
  loading = false,
}: EvaluationOverviewTopLowCardProps): JSX.Element {
  const { t } = useEvaluationOverviewTranslation();
  const theme = useTheme();

  if (scope === null || !enabled) {
    return (
      <SectionCard
        titleComponent="h2"
        title={t("topLow.sectionTitle")}
        subtitle={t("topLow.sectionSubtitle")}
      >
        <Box role="status" aria-live="polite" sx={visuallyHiddenSx}>
          {loading ? t("topLow.loading") : t("topLow.emptyTitle")}
        </Box>
        <Box aria-busy={loading}>
          {loading ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Skeleton variant="rounded" height={96} />
              <Skeleton variant="rounded" height={96} />
            </Box>
          ) : null}
        </Box>
      </SectionCard>
    );
  }

  return (
    <SectionCard
      titleComponent="h2"
      title={t("topLow.sectionTitle")}
      subtitle={t("topLow.sectionSubtitle")}
    >
      <Box
        sx={{ display: "flex", flexDirection: "column", gap: theme.spacing(3) }}
      >
        <RankingSection
          title={t("topLow.topTitle")}
          type={EvaluationRankingType.Top}
          scope={scope}
        />
        <Divider />
        <RankingSection
          title={t("topLow.lowTitle")}
          type={EvaluationRankingType.Low}
          scope={scope}
        />
      </Box>
    </SectionCard>
  );
}
