export const EvaluationPeriodStatus = {
  Draft: 0,
  Open: 1,
  Closed: 2,
} as const;

export type EvaluationPeriodStatus = (typeof EvaluationPeriodStatus)[keyof typeof EvaluationPeriodStatus];

export interface EvaluationPeriodDto {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  status: EvaluationPeriodStatus;
  isActive: boolean;
}

export interface CreateEvaluationPeriodDto {
  name: string;
  year: number;
  month: number;
}

export interface UpdateEvaluationPeriodDto {
  name?: string;
  year?: number;
  month?: number;
}
