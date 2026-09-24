import type { OfferStatus } from "./recruitment.enums";
import type {
  PageFilter,
  RecruitmentPagedResult,
} from "./recruitmentQuery.types";

export interface JobOfferListDto {
  id: number;
  jobApplicationId: number;
  vacancyTitle: string | null;
  candidateName: string | null;
  salary: number;
  startDate: string;
  expiryDate: string | null;
  status: OfferStatus;
  sentOn: string | null;
  decidedOn: string | null;
  isActive: boolean;
}

export interface JobOfferDto {
  id: number;
  jobApplicationId: number;
  vacancyTitle: string | null;
  candidateName: string | null;
  salary: number;
  startDate: string;
  expiryDate: string | null;
  benefits: string | null;
  termsNotes: string | null;
  status: OfferStatus;
  sentByUserId: string | null;
  sentOn: string | null;
  decisionByUserId: string | null;
  decidedOn: string | null;
  decisionNotes: string | null;
  isActive: boolean;
}

export interface CreateJobOfferDto {
  jobApplicationId: number;
  salary: number;
  startDate: string;
  expiryDate: string;
  benefits?: string | null;
  termsNotes?: string | null;
}

export interface UpdateJobOfferDto {
  salary: number;
  startDate: string;
  expiryDate: string;
  benefits?: string | null;
  termsNotes?: string | null;
}

export interface OfferDecisionDto {
  decisionNotes?: string | null;
}

export interface RejectOfferDto {
  decisionNotes: string;
}

export interface JobOfferFilterDto extends PageFilter {
  jobApplicationId?: number | null;
  status?: OfferStatus | null;
  fromDate?: string | null;
  toDate?: string | null;
}

export type JobOfferPagedResult =
  RecruitmentPagedResult<JobOfferListDto>;
