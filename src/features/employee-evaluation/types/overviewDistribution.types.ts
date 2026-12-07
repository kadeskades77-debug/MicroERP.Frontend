import type {
  EvaluationReportPeriod,
  FinalRate,
} from "./employeeEvaluation.types";

// =========================================================
// Overview Distribution Filter DTO (Group 2)
// Year/Period/Month/Quarter/HalfYear plus the optional
// TemplateId narrowing selector. NO departmentId (the backend
// distribution filter has none), NO Status (Approved-only by
// design), NO paging.
// =========================================================

export interface OverviewDistributionFilterDto {
  year: number;
  period: EvaluationReportPeriod;
  month?: number;
  quarter?: number;
  halfYear?: number;
  templateId?: number;
}

// =========================================================
// Overview Distribution DTO
// The backend serializes enums as strings
// (JsonStringEnumConverter), so the wire value is the enum
// name ("Poor" … "Excellent"); the numeric const is accepted
// too. D3: no normalization or fallback is applied anywhere —
// unknown values are never coerced to Poor.
// =========================================================

export type OverviewDistributionFinalRateWire =
  | FinalRate
  | "Poor"
  | "Acceptable"
  | "Good"
  | "VeryGood"
  | "Excellent";

export interface OverviewDistributionBucketDto {
  finalRate: OverviewDistributionFinalRateWire;
  count: number;
  share: number | null;
}
