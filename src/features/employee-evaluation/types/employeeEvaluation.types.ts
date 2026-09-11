export interface EmployeeEvaluationStatisticsDto {
  totalEmployees: number;
  evaluatedEmployees: number;
  draftEvaluations: number;
  inProgressEvaluations: number;
  submittedEvaluations: number;
  approvedEvaluations: number;
  rejectedEvaluations: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  excellentEmployees: number;
  veryGoodEmployees: number;
  goodEmployees: number;
  acceptableEmployees: number;
  poorEmployees: number;
}

export const EvaluationRankingType = {
  Top: 1,
  Low: 2,
} as const;

export type EvaluationRankingType = (typeof EvaluationRankingType)[keyof typeof EvaluationRankingType];

export const FinalRate = {
  Poor: 0,
  Acceptable: 1,
  Good: 2,
  VeryGood: 3,
  Excellent: 4,
} as const;

export type FinalRate = (typeof FinalRate)[keyof typeof FinalRate];

export const EmployeeEvaluationStatus = {
  Draft: 0,
  InProgress: 1,
  Submitted: 2,
  Approved: 3,
  Rejected: 4,
} as const;

export type EmployeeEvaluationStatus = (typeof EmployeeEvaluationStatus)[keyof typeof EmployeeEvaluationStatus];

export interface EmployeeEvaluationRankingDto {
  employeeId: number;
  employeeName: string;
  departmentId: number;
  departmentName: string;
  year: number;
  month: number;
  templateName: string;
  totalScore: number;
  finalRate: FinalRate;
  status: EmployeeEvaluationStatus;
  type: EvaluationRankingType;
  rank: number;
}

export interface EvaluationRankingFilterDto {
  type: EvaluationRankingType;
  rankingCount?: number;
  departmentId?: number;
  year?: number;
  month?: number;
  groupByDepartment: boolean;
}
