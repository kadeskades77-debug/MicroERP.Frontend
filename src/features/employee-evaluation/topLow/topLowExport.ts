import { sanitizeFilename, triggerDownload } from "../../../utils/downloadUtils";
import { EvaluationRankingType, EvaluationReportPeriod } from "../types/employeeEvaluation.types";
import { getTopLowCombinedExcel, getTopLowSingleExcel } from "./topLowApi";
import type {
  TopLowExportKind,
  TopLowFilterParams,
  TopLowPeriodFilter,
} from "./types";

/**
 * SINGLE score formatter for the whole Top/Low feature. The backend already
 * rounds to 2 decimal places — do NOT use formatScore/toFixed(1) anywhere.
 */
export function formatTopLowScore(value: number): string {
  return value.toFixed(2);
}

/** ASCII period label, mirrors the backend file-name label. */
export function buildExportPeriodLabel(period: TopLowPeriodFilter): string {
  switch (period.period) {
    case EvaluationReportPeriod.Monthly:
      return `${period.year}-Monthly-${period.month ?? 1}`;
    case EvaluationReportPeriod.Quarterly:
      return `${period.year}-Quarterly-Q${period.quarter ?? 1}`;
    case EvaluationReportPeriod.HalfYearly:
      return `${period.year}-HalfYearly-${period.halfYear ?? 1}`;
    case EvaluationReportPeriod.Yearly:
    default:
      return `${period.year}`;
  }
}

export function buildTopLowExportFilename(
  kind: TopLowExportKind,
  period: TopLowPeriodFilter,
): string {
  const label = buildExportPeriodLabel(period);
  const base =
    kind === "top"
      ? "Top-Evaluations"
      : kind === "low"
        ? "Low-Evaluations"
        : "Top-Low-Evaluations";
  return sanitizeFilename(`${base}-${label}.xlsx`);
}

/**
 * Fetches the Excel blob with exactly the applied filters and downloads it.
 * Returns the file name used (for the success snackbar).
 */
export async function downloadTopLowExcel(
  kind: TopLowExportKind,
  params: TopLowFilterParams,
  lang: "en" | "ar",
): Promise<string> {
  const blob =
    kind === "combined"
      ? await getTopLowCombinedExcel(params, lang)
      : await getTopLowSingleExcel(
          {
            ...params,
            type:
              kind === "top"
                ? EvaluationRankingType.Top
                : EvaluationRankingType.Low,
          },
          lang,
        );

  const filename = buildTopLowExportFilename(kind, params);
  triggerDownload(blob, filename);
  return filename;
}
