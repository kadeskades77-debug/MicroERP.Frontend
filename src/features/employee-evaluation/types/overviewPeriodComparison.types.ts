import type { EvaluationReportPeriod } from "./employeeEvaluation.types";

// =========================================================
// Period Comparison (PC) Filter DTO
// Verified contract (F-PC.1): exactly the approved family
// shape — required Year, the Period granularity and the
// optional narrowing sub-selectors. No date range, no status
// selector, no paging, no template selector and no department
// selector in V1 (org-wide scope).
// =========================================================

export interface PeriodComparisonFilterDto {
  year: number;
  period: EvaluationReportPeriod;
  month?: number;
  quarter?: number;
  halfYear?: number;
}

// =========================================================
// Period Comparison Response DTO
// Verified contract (F-PC.1) — camelCase wire names come from
// the backend serializer configuration; every backend nullable
// is an explicit `| null` here (never silently optional).
//
//   - top level: currentPeriod / previousPeriod metadata plus
//     one templates[] entry per template id (the UNION of both
//     periods, ordered by template id ascending);
//   - top-level period metadata carries ONLY label + startDate;
//     these are never duplicated inside template-level sides;
//   - previousPeriod is null at the top level when no eligible
//     previous period exists (a success response, never a
//     failure);
//   - each template nests currentPeriod { average, count },
//     previousPeriod { average, count } and
//     comparison { deltaPoints, deltaPercent }; a side whose
//     template is absent (or a null previous period) is null
//     for that whole nested object; a template not present in
//     BOTH periods gets comparison = null;
//   - averages are equal-weight means of already-rounded
//     per-employee means (2 dp); an empty side yields null
//     (never a fabricated 0) while a truthful computed 0 stays
//     0;
//   - deltaPoints = current average - previous average
//     (Current - Previous); deltaPercent is null when the
//     previous average is null or 0 (never divide by zero).
// =========================================================

export interface PeriodComparisonPeriodDto {
  label: string;
  startDate: string;
}

export interface PeriodComparisonTemplatePeriodDto {
  average: number | null;
  count: number;
}

export interface PeriodComparisonDeltaDto {
  deltaPoints: number | null;
  deltaPercent: number | null;
}

export interface PeriodComparisonTemplateDto {
  templateId: number;
  templateName: string | null;
  templateIsDeleted: boolean;
  currentPeriod: PeriodComparisonTemplatePeriodDto | null;
  previousPeriod: PeriodComparisonTemplatePeriodDto | null;
  comparison: PeriodComparisonDeltaDto | null;
}

export interface PeriodComparisonDto {
  currentPeriod: PeriodComparisonPeriodDto;
  previousPeriod: PeriodComparisonPeriodDto | null;
  templates: PeriodComparisonTemplateDto[];
}
