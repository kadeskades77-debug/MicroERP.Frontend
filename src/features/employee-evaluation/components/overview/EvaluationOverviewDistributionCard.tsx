import type { JSX } from "react";

import {
  Box,
  Button,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import { useTranslation } from "../../../../app/i18n";
import { EmptyState, PageError, SectionCard } from "../../../../components";
import { useEvaluationOverviewTranslation } from "../../evaluationOverviewTranslations";
import { FinalRate } from "../../types/employeeEvaluation.types";
import type { OverviewDistributionBucketDto } from "../../types/overviewDistribution.types";
import { getFinalRateLabel } from "../../utils/employeeEvaluationUtils";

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

// Explicit display order = enum order (D3).
const DISPLAY_LEVELS = [
  FinalRate.Poor,
  FinalRate.Acceptable,
  FinalRate.Good,
  FinalRate.VeryGood,
  FinalRate.Excellent,
] as const;

const FINAL_RATE_NAMES: Record<number, string> = {
  [FinalRate.Poor]: "Poor",
  [FinalRate.Acceptable]: "Acceptable",
  [FinalRate.Good]: "Good",
  [FinalRate.VeryGood]: "VeryGood",
  [FinalRate.Excellent]: "Excellent",
};

/**
 * D3: buckets are matched by `finalRate` VALUE (numeric const or the
 * serialized enum name) — never by array index. Unknown wire values
 * match nothing and are never coerced to Poor (no silent fallback).
 */
function matchesLevel(
  bucket: OverviewDistributionBucketDto,
  level: (typeof DISPLAY_LEVELS)[number],
): boolean {
  return (
    bucket.finalRate === level ||
    bucket.finalRate === FINAL_RATE_NAMES[level]
  );
}

export interface EvaluationOverviewDistributionCardProps {
  loading: boolean;
  error: boolean;
  data: OverviewDistributionBucketDto[] | null;
  onRetry: () => void;
}

export function EvaluationOverviewDistributionCard({
  loading,
  error,
  data,
  onRetry,
}: EvaluationOverviewDistributionCardProps): JSX.Element {
  const { t } = useEvaluationOverviewTranslation();
  const { t: tShared } = useTranslation();

  const isEmptySuccess = data !== null && data.length === 0;

  const announcement = loading
    ? t("distribution.loading")
    : error
      ? t("distribution.errorTitle")
      : data === null || isEmptySuccess
        ? t("distribution.emptyTitle")
        : "";

  const rows = data
    ? DISPLAY_LEVELS.map((level) => {
        const bucket = data.find((entry) =>
          matchesLevel(entry, level),
        );
        return {
          level,
          labelKey: getFinalRateLabel(level),
          count: bucket ? bucket.count : 0,
          share: bucket ? bucket.share : null,
        };
      })
    : [];

  return (
    <SectionCard
      titleComponent="h2"
      title={t("distribution.sectionTitle")}
      subtitle={t("distribution.sectionSubtitle")}
    >
      <Box role="status" aria-live="polite" sx={visuallyHiddenSx}>
        {announcement}
      </Box>
      <Box aria-busy={loading}>
        {loading ? (
          <Skeleton variant="rounded" height={220} />
        ) : error ? (
          <PageError
            message={t("distribution.errorTitle")}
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
            title={t("distribution.emptyTitle")}
            titleComponent="h3"
            description={t("distribution.emptyDescription")}
          />
        ) : (
          <Box>
            <Table
              size="small"
              aria-label={t("distribution.sectionTitle")}
            >
              <TableHead>
                <TableRow>
                  <TableCell scope="col">
                    {t("distribution.levelLabel")}
                  </TableCell>
                  <TableCell scope="col" align="right">
                    {t("distribution.countLabel")}
                  </TableCell>
                  <TableCell scope="col" align="right">
                    {t("distribution.shareLabel")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.level}>
                    <TableCell component="th" scope="row">
                      {tShared(row.labelKey)}
                    </TableCell>
                    <TableCell align="right">
                      {String(row.count)}
                    </TableCell>
                    <TableCell align="right">
                      {row.share === null || row.share === undefined
                        ? t("distribution.shareUnavailable")
                        : `${Number(row.share).toFixed(2)}%`}
                      {row.share !== null &&
                        row.share !== undefined && (
                          <Box
                            aria-hidden
                            sx={{
                              mt: 0.5,
                              height: 4,
                              borderRadius: 1,
                              bgcolor: "action.hover",
                              overflow: "hidden",
                            }}
                          >
                            <Box
                              sx={{
                                height: "100%",
                                width: `${Number(row.share)}%`,
                                bgcolor: "primary.main",
                              }}
                            />
                          </Box>
                        )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Typography
              component="p"
              variant="caption"
              color="text.secondary"
              sx={{ mt: 1.5, display: "block" }}
            >
              {t("distribution.disclosure")}
            </Typography>
          </Box>
        )}
      </Box>
    </SectionCard>
  );
}
