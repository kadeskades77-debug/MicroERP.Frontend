import type { ReactNode } from "react";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";

import { useTranslation } from "../../../../app/i18n";
import { FilterBar } from "../../../../components";
import type { ClosedPeriodScope } from "../../hooks/useClosedPeriodScope";
import { EvaluationReportPeriod } from "../../types/employeeEvaluation.types";
import type { ReportPeriodFilterValues } from "../../types/employeeEvaluationReports.types";

// =========================================================
// Shared Label Keys
// =========================================================

export const REPORT_PERIOD_LABEL_KEYS: Record<number, string> = {
  [EvaluationReportPeriod.Monthly]: "evaluationReports.periodMonthly",
  [EvaluationReportPeriod.Quarterly]: "evaluationReports.periodQuarterly",
  [EvaluationReportPeriod.HalfYearly]: "evaluationReports.periodHalfYearly",
  [EvaluationReportPeriod.Yearly]: "evaluationReports.periodYearly",
};

export const MONTH_LABEL_KEYS = [
  "evaluation.month1",
  "evaluation.month2",
  "evaluation.month3",
  "evaluation.month4",
  "evaluation.month5",
  "evaluation.month6",
  "evaluation.month7",
  "evaluation.month8",
  "evaluation.month9",
  "evaluation.month10",
  "evaluation.month11",
  "evaluation.month12",
];

export const QUARTER_LABEL_KEYS = [
  "evaluationReports.quarter1",
  "evaluationReports.quarter2",
  "evaluationReports.quarter3",
  "evaluationReports.quarter4",
];

export const HALF_YEAR_LABEL_KEYS = [
  "evaluationReports.halfYear1",
  "evaluationReports.halfYear2",
];

export const STATUS_LABEL_KEYS: Record<number, string> = {
  0: "evaluation.draft",
  1: "evaluation.inProgress",
  2: "evaluation.submitted",
  3: "evaluation.approved",
  4: "evaluation.rejected",
};

// =========================================================
// ClosedPeriodFilters
// =========================================================

export interface ClosedPeriodFiltersApply {
  onApply: () => void;
  dirty: boolean;
  disabled?: boolean;
}

export interface ClosedPeriodFiltersProps {
  values: ReportPeriodFilterValues;
  scope: ClosedPeriodScope;
  onChange: (patch: Partial<ReportPeriodFilterValues>) => void;
  disabled?: boolean;
  hidePeriod?: boolean;
  apply?: ClosedPeriodFiltersApply;
  exportButton?: ReactNode;
  extra?: ReactNode;
}

export function ClosedPeriodFilters({
  values,
  scope,
  onChange,
  disabled,
  hidePeriod,
  apply,
  exportButton,
  extra,
}: ClosedPeriodFiltersProps) {
  const { t } = useTranslation();

  const busy = disabled || scope.loading;

  if (!scope.loading && !scope.hasAnyClosedPeriod) {
    return (
      <Alert severity="info" sx={{ mb: 2 }}>
        {t("evaluationReports.noClosedPeriods")}
      </Alert>
    );
  }

  const yearOptions =
    values.period === EvaluationReportPeriod.Yearly
      ? scope.years.filter((year) => scope.yearClosed(year))
      : scope.years;

  const monthOptions = scope.months(values.year);

  const quarterOptions = [1, 2, 3, 4].filter((quarter) =>
    scope.quarterClosed(values.year, quarter),
  );

  const halfYearOptions = [1, 2].filter((halfYear) =>
    scope.halfYearClosed(values.year, halfYear),
  );

  const selectionValid = scope.isValidSelection(values);

  const handleYear = (year: number) => {
    onChange({ year, ...scope.subdivisionFor(values.period, year) });
  };

  const handlePeriod = (period: EvaluationReportPeriod) => {
    onChange({ period, ...scope.subdivisionFor(period, values.year) });
  };

  return (
    <FilterBar
      sx={{ p: 0, borderBottom: 0 }}
      label={t("evaluationReports.title")}
    >
      <FormControl size="small" sx={{ minWidth: 100 }} disabled={busy}>
        <InputLabel>{t("evaluation.year")}</InputLabel>
        <Select
          value={yearOptions.includes(values.year) ? values.year : ""}
          label={t("evaluation.year")}
          onChange={(e) => handleYear(Number(e.target.value))}
          sx={{ backgroundColor: "background.default" }}
        >
          {yearOptions.map((year) => (
            <MenuItem key={year} value={year}>
              {year}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {!hidePeriod && (
        <FormControl size="small" sx={{ minWidth: 130 }} disabled={busy}>
          <InputLabel>{t("evaluationReports.period")}</InputLabel>
          <Select
            value={values.period}
            label={t("evaluationReports.period")}
            onChange={(e) => handlePeriod(Number(e.target.value) as EvaluationReportPeriod)}
            sx={{ backgroundColor: "background.default" }}
          >
            {Object.entries(REPORT_PERIOD_LABEL_KEYS).map(([val, labelKey]) => (
              <MenuItem key={val} value={Number(val)}>
                {t(labelKey)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}

      {values.period === EvaluationReportPeriod.Monthly && (
        <FormControl size="small" sx={{ minWidth: 130 }} disabled={busy}>
          <InputLabel>{t("evaluation.month")}</InputLabel>
          <Select
            value={values.month ?? ""}
            label={t("evaluation.month")}
            onChange={(e) => onChange({ month: Number(e.target.value) })}
            sx={{ backgroundColor: "background.default" }}
          >
            {monthOptions.map((month) => (
              <MenuItem key={month} value={month}>
                {t(MONTH_LABEL_KEYS[month - 1])}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}

      {values.period === EvaluationReportPeriod.Quarterly && (
        <FormControl size="small" sx={{ minWidth: 100 }} disabled={busy}>
          <InputLabel>{t("evaluationReports.quarter")}</InputLabel>
          <Select
            value={values.quarter ?? ""}
            label={t("evaluationReports.quarter")}
            onChange={(e) => onChange({ quarter: Number(e.target.value) })}
            sx={{ backgroundColor: "background.default" }}
          >
            {quarterOptions.map((quarter) => (
              <MenuItem key={quarter} value={quarter}>
                {t(QUARTER_LABEL_KEYS[quarter - 1])}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}

      {values.period === EvaluationReportPeriod.HalfYearly && (
        <FormControl size="small" sx={{ minWidth: 100 }} disabled={busy}>
          <InputLabel>{t("evaluationReports.halfYear")}</InputLabel>
          <Select
            value={values.halfYear ?? ""}
            label={t("evaluationReports.halfYear")}
            onChange={(e) => onChange({ halfYear: Number(e.target.value) })}
            sx={{ backgroundColor: "background.default" }}
          >
            {halfYearOptions.map((halfYear) => (
              <MenuItem key={halfYear} value={halfYear}>
                {t(HALF_YEAR_LABEL_KEYS[halfYear - 1])}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}

      {extra}

      <Box
        sx={{
          marginInlineStart: { xs: 0, sm: "auto" },
          flexWrap: "wrap",
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        {apply?.dirty && !busy && (
          <Typography variant="caption" color="warning.main">
            {t("evaluationReports.filtersChanged")}
          </Typography>
        )}
        {busy && <CircularProgress size={16} color="inherit" />}
        {apply && (
          <Button
            variant="outlined"
            size="small"
            onClick={apply.onApply}
            disabled={
              busy ||
              !apply.dirty ||
              apply.disabled ||
              !selectionValid
            }
          >
            {t("common.apply")}
          </Button>
        )}
        {exportButton}
      </Box>
    </FilterBar>
  );
}
