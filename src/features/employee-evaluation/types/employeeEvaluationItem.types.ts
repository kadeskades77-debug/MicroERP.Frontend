// =========================================================
// EmployeeEvaluationItem DTOs
// =========================================================

export interface EmployeeEvaluationItemDto {
  id: number;
  criterionId: number;
  criterionName: string;
  maxScore: number;
  weight: number;
  score: number;
  weightedScore: number;
  notes: string | null;
}

export interface CreateEmployeeEvaluationItemDto {
  criterionId: number;
  score: number;
  notes?: string;
}

export interface UpdateEmployeeEvaluationItemDto {
  criterionId: number;
  score: number;
  notes?: string;
}
