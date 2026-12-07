import type {
  EvaluationReportPeriod,
  FinalRate,
} from "./employeeEvaluation.types";

// =========================================================
// Overview Department Summary (DP) — contract types
// Mirrors Backend `DepartmentSummaryFilterDto` /
// `DepartmentSummaryRowDto` exactly (verified F-DP.1):
//   - filter = period selectors only (Year/Period/Month/
//     Quarter/HalfYear) — NO TemplateId, NO DepartmentId,
//     NO paging, NO From-To, NO Status;
//   - one row per {DepartmentId, TemplateId} pair; the DTO
//     carries no templateName (never invented client-side);
//   - averageScore/finalRate are nullable — null means "no
//     data" (P5 Option A / Q6.5), never a fabricated 0.
// =========================================================

export interface OverviewDepartmentSummaryFilterDto {
  year: number;
  period: EvaluationReportPeriod;
  month?: number;
  quarter?: number;
  halfYear?: number;
}

// Wire row: the backend serializes FinalRate as the enum name
// (JsonStringEnumConverter); null stays null on the wire.
export interface OverviewDepartmentSummaryRowWireDto {
  departmentId: number;
  departmentName: string;
  templateId: number;
  evaluatedCount: number;
  averageScore: number | null;
  finalRate: FinalRate | string | null;
}

export interface OverviewDepartmentSummaryRowDto {
  departmentId: number;
  departmentName: string;
  templateId: number;
  evaluatedCount: number;
  averageScore: number | null;
  finalRate: FinalRate | null;
}
