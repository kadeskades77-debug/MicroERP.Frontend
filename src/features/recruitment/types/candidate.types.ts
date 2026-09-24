import type { CandidateSource } from "./recruitment.enums";
import type {
  PageFilter,
  RecruitmentPagedResult,
} from "./recruitmentQuery.types";

export interface CandidateListDto {
  id: number;
  fullName: string;
  email: string | null;
  phone: string | null;
  source: CandidateSource;
  currentTitle: string | null;
  yearsOfExperience: number;
  isActive: boolean;
}

export interface CandidateDto {
  id: number;
  fullName: string;
  email: string | null;
  phone: string | null;
  source: CandidateSource;
  currentTitle: string | null;
  yearsOfExperience: number;
  expectedSalary: number | null;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
  notes: string | null;
  userId: string | null;
  resumeFileName: string | null;
  resumeContentType: string | null;
  resumeFileSize: number | null;
  isActive: boolean;
}

export interface CreateCandidateDto {
  fullName: string;
  email?: string | null;
  phone?: string | null;
  source: CandidateSource;
  currentTitle?: string | null;
  yearsOfExperience: number;
  expectedSalary?: number | null;
  linkedinUrl?: string | null;
  portfolioUrl?: string | null;
  notes?: string | null;
}

export interface UpdateCandidateDto {
  fullName?: string;
  email?: string | null;
  phone?: string | null;
  source?: CandidateSource;
  currentTitle?: string | null;
  yearsOfExperience?: number;
  expectedSalary?: number | null;
  linkedinUrl?: string | null;
  portfolioUrl?: string | null;
  notes?: string | null;
}

export type CandidateFilterDto = PageFilter;

export type CandidatePagedResult =
  RecruitmentPagedResult<CandidateListDto>;
