export const EvaluationCriterionSource = {
  Manual: 0,
  AttendancePerformance: 1,
} as const;

export type EvaluationCriterionSource = (typeof EvaluationCriterionSource)[keyof typeof EvaluationCriterionSource];

export interface EvaluationCriterionDto {
  id: number;
  templateId: number;
  name: string;
  description: string | null;
  maxScore: number;
  weight: number;
  sortOrder: number;
  source: EvaluationCriterionSource;
}

export interface EvaluationTemplateDto {
  id: number;
  name: string;
  description: string | null;
  isActive: boolean;
  criteria: EvaluationCriterionDto[];
}

export interface CreateEvaluationCriterionDto {
  name: string;
  description?: string;
  maxScore: number;
  weight: number;
  sortOrder: number;
}

export interface UpdateEvaluationCriterionDto {
  id: number;
  name?: string;
  description?: string;
  maxScore?: number;
  weight?: number;
  sortOrder?: number;
}

export interface CreateEvaluationTemplateDto {
  name: string;
  description?: string;
  criteria: CreateEvaluationCriterionDto[];
}

export interface UpdateEvaluationTemplateDto {
  name?: string;
  description?: string;
  criteria?: UpdateEvaluationCriterionDto[];
}
