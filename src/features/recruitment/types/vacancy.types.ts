import type {
  EmploymentType,
  VacancyStatus,
} from "./recruitment.enums";
import type {
  PageFilter,
  RecruitmentPagedResult,
} from "./recruitmentQuery.types";

export interface JobVacancyListDto {
  id: number;
  code: string;
  titleAr: string;
  titleEn: string;
  status: VacancyStatus;
  employmentType: EmploymentType;
  numberOfOpenings: number;
  expiresOn: string | null;
  departmentName: string | null;
  positionName: string | null;
  isActive: boolean;
}

export interface JobVacancyDto {
  id: number;
  code: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string | null;
  descriptionEn: string | null;
  requirements: string | null;
  departmentId: number;
  departmentName: string | null;
  positionId: number;
  positionName: string | null;
  employmentType: EmploymentType;
  numberOfOpenings: number;
  location: string | null;
  minSalary: number | null;
  maxSalary: number | null;
  hiringManagerEmployeeId: number | null;
  recruiterEmployeeId: number | null;
  status: VacancyStatus;
  publishedOn: string | null;
  closedOn: string | null;
  expiresOn: string | null;
  rejectionNotes: string | null;
  notes: string | null;
  isActive: boolean;
}

export interface CreateJobVacancyDto {
  code: string;
  titleAr: string;
  titleEn: string;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  requirements?: string | null;
  departmentId: number;
  positionId: number;
  employmentType: EmploymentType;
  numberOfOpenings: number;
  location?: string | null;
  minSalary?: number | null;
  maxSalary?: number | null;
  hiringManagerEmployeeId?: number | null;
  recruiterEmployeeId?: number | null;
  expiresOn?: string | null;
  notes?: string | null;
}

export interface UpdateJobVacancyDto {
  code?: string;
  titleAr?: string;
  titleEn?: string;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  requirements?: string | null;
  departmentId?: number;
  positionId?: number;
  employmentType?: EmploymentType;
  numberOfOpenings?: number;
  location?: string | null;
  minSalary?: number | null;
  maxSalary?: number | null;
  hiringManagerEmployeeId?: number | null;
  recruiterEmployeeId?: number | null;
  expiresOn?: string | null;
  notes?: string | null;
}

export type JobVacancyFilterDto = PageFilter;

export type JobVacancyPagedResult =
  RecruitmentPagedResult<JobVacancyListDto>;
