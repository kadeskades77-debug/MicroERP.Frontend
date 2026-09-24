import type {
  InterviewRecommendation,
  InterviewStatus,
  InterviewType,
} from "./recruitment.enums";
import type {
  PageFilter,
  RecruitmentPagedResult,
} from "./recruitmentQuery.types";

export interface InterviewListDto {
  id: number;
  jobApplicationId: number;
  candidateName: string | null;
  interviewType: InterviewType;
  interviewerEmployeeId: number | null;
  interviewerName: string | null;
  scheduledOn: string;
  durationMinutes: number;
  status: InterviewStatus;
  roundNumber: number;
  location: string | null;
  isActive: boolean;
}

export interface InterviewDto {
  id: number;
  jobApplicationId: number;
  candidateId: number | null;
  candidateName: string | null;
  jobVacancyId: number | null;
  vacancyTitle: string | null;
  interviewType: InterviewType;
  interviewerEmployeeId: number | null;
  interviewerName: string | null;
  scheduledOn: string;
  durationMinutes: number;
  meetingLink: string | null;
  location: string | null;
  status: InterviewStatus;
  roundNumber: number;
  notes: string | null;
  cancelReason: string | null;
  completedOn: string | null;
  evaluation: InterviewEvaluationDto | null;
  isActive: boolean;
}

export interface CreateInterviewDto {
  jobApplicationId: number;
  interviewType: InterviewType;
  interviewerEmployeeId: number;
  scheduledOn: string;
  durationMinutes: number;
  meetingLink?: string | null;
  location?: string | null;
  roundNumber: number;
  notes?: string | null;
}

export interface UpdateInterviewDto {
  interviewType?: InterviewType;
  interviewerEmployeeId?: number;
  scheduledOn?: string;
  durationMinutes?: number;
  meetingLink?: string | null;
  location?: string | null;
  roundNumber?: number;
  notes?: string | null;
}

export interface RescheduleInterviewDto {
  scheduledOn: string;
}

export interface CancelInterviewDto {
  cancelReason: string;
}

export interface NoShowInterviewDto {
  notes?: string | null;
}

export interface InterviewEvaluationDto {
  id: number;
  interviewId: number;
  overallRating: number;
  recommendation: InterviewRecommendation;
  technicalSkillsRating: number | null;
  communicationRating: number | null;
  cultureFitRating: number | null;
  strengths: string | null;
  weaknesses: string | null;
  comments: string | null;
  evaluatedByUserId: string | null;
  evaluatedOn: string;
  isActive: boolean;
}

export interface CreateInterviewEvaluationDto {
  interviewId: number;
  overallRating: number;
  recommendation: InterviewRecommendation;
  technicalSkillsRating?: number | null;
  communicationRating?: number | null;
  cultureFitRating?: number | null;
  strengths?: string | null;
  weaknesses?: string | null;
  comments?: string | null;
}

export interface UpdateInterviewEvaluationDto {
  overallRating?: number;
  recommendation?: InterviewRecommendation;
  technicalSkillsRating?: number | null;
  communicationRating?: number | null;
  cultureFitRating?: number | null;
  strengths?: string | null;
  weaknesses?: string | null;
  comments?: string | null;
}

export interface InterviewFilterDto extends PageFilter {
  jobApplicationId?: number | null;
  interviewerEmployeeId?: number | null;
  status?: InterviewStatus | null;
}

export type InterviewPagedResult =
  RecruitmentPagedResult<InterviewListDto>;
