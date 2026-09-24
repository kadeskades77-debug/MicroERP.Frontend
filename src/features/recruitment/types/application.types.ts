import type {
  ApplicationStatus,
  ScreeningResult,
} from "./recruitment.enums";
import type {
  PageFilter,
  RecruitmentPagedResult,
} from "./recruitmentQuery.types";

export interface JobApplicationListDto {
  id: number;
  jobVacancyId: number;
  vacancyTitle: string | null;
  candidateId: number;
  candidateName: string | null;
  status: ApplicationStatus;
  screeningResult: ScreeningResult;
  appliedOn: string;
  isActive: boolean;
}

export interface JobApplicationDto {
  id: number;
  jobVacancyId: number;
  vacancyTitle: string | null;
  candidateId: number;
  candidateName: string | null;
  status: ApplicationStatus;
  appliedOn: string;
  coverLetter: string | null;
  screeningResult: ScreeningResult;
  screeningNotes: string | null;
  screenedByUserId: string | null;
  screenedOn: string | null;
  rejectionReason: string | null;
  rejectedByUserId: string | null;
  rejectedOn: string | null;
  withdrawnOn: string | null;
  isActive: boolean;
}

export interface CreateJobApplicationDto {
  jobVacancyId: number;
  candidateId: number;
  coverLetter?: string | null;
}

export interface UpdateJobApplicationDto {
  coverLetter?: string | null;
}

export interface ScreeningDto {
  screeningNotes?: string | null;
}

export interface ChangeApplicationStatusDto {
  newStatus: ApplicationStatus;
}

export interface RejectJobApplicationDto {
  reason: string;
  screeningNotes?: string | null;
}

export interface JobApplicationFilterDto extends PageFilter {
  vacancyId?: number | null;
  candidateId?: number | null;
  status?: ApplicationStatus | null;
}

export type JobApplicationPagedResult =
  RecruitmentPagedResult<JobApplicationListDto>;
