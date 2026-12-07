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
} from "@mui/material";

import { useTranslation } from "../../../../app/i18n";
import { EmptyState, PageError, SectionCard } from "../../../../components";
import { useDepartmentSummaryTranslation } from "../../departmentSummaryTranslations";
import type { OverviewDepartmentSummaryRowDto } from "../../types/overviewDepartmentSummary.types";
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

// =========================================================
// Department Summary (DP) card — F-DP.4 / F-DP.5
// P5 Option A semantics: a null AverageScore renders "—"
// (never a fabricated 0); a truthful computed 0 renders
// "0.00". TemplateId = 0 is the Backend no-template
// sentinel and renders "—" (the DTO carries no template
// name — IDs are displayed as-is, never resolved).
// =========================================================

export interface EvaluationOverviewDepartmentSummaryCardProps {
  loading: boolean;
  error: boolean;
  data: OverviewDepartmentSummaryRowDto[] | null;
  onRetry: () => void;
}

function formatAverage(averageScore: number | null): string {
  if (averageScore === null || averageScore === undefined) {
    return "—";
  }
  return Number(averageScore).toFixed(2);
}

export function EvaluationOverviewDepartmentSummaryCard({
  loading,
  error,
  data,
  onRetry,
}: EvaluationOverviewDepartmentSummaryCardProps): JSX.Element {
  const { t } = useDepartmentSummaryTranslation();
  const { t: tShared } = useTranslation();

  const isEmptySuccess = data !== null && data.length === 0;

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
          <Box sx={{ overflowX: "auto" }}>
            <Table
              size="small"
              aria-label={t("sectionTitle")}
              sx={{ minWidth: 560 }}
            >
              <TableHead>
                <TableRow>
                  <TableCell scope="col">
                    {t("departmentLabel")}
                  </TableCell>
                  <TableCell scope="col" align="right">
                    {t("templateIdLabel")}
                  </TableCell>
                  <TableCell scope="col" align="right">
                    {t("evaluatedCountLabel")}
                  </TableCell>
                  <TableCell scope="col" align="right">
                    {t("averageLabel")}
                  </TableCell>
                  <TableCell scope="col" align="right">
                    {t("finalRateLabel")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.map((row) => (
                  <TableRow key={`${row.departmentId}-${row.templateId}`}>
                    <TableCell component="th" scope="row">
                      {row.departmentName}
                    </TableCell>
                    <TableCell align="right">
                      {row.templateId === 0
                        ? t("unavailable")
                        : String(row.templateId)}
                    </TableCell>
                    <TableCell align="right">
                      {String(row.evaluatedCount)}
                    </TableCell>
                    <TableCell align="right">
                      {formatAverage(row.averageScore)}
                    </TableCell>
                    <TableCell align="right">
                      {row.finalRate === null || row.finalRate === undefined
                        ? t("unavailable")
                        : tShared(getFinalRateLabel(row.finalRate))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}
      </Box>
    </SectionCard>
  );
}
