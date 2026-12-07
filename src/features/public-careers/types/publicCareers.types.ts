import type { PagedResult } from "../../../services/api/types";
import type { EmploymentType } from "../../recruitment/types/recruitment.enums";

export interface PublicJobVacancyListFilter {
  search?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface PublicJobVacancyListDto {
  id: number;
  code: string;
  titleAr: string;
  titleEn: string;
  employmentType: EmploymentType;
  numberOfOpenings: number;
  departmentName: string | null;
  positionName: string | null;
  location: string | null;
  publishedOn: string | null;
  expiresOn: string | null;
}

export interface PublicJobVacancyDetailDto {
  id: number;
  code: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string | null;
  descriptionEn: string | null;
  requirements: string | null;
  departmentName: string | null;
  positionName: string | null;
  employmentType: EmploymentType;
  numberOfOpenings: number;
  location: string | null;
  publishedOn: string | null;
  expiresOn: string | null;
}

export interface PublicJobVacancyListResult
  extends PagedResult<PublicJobVacancyListDto> {
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface PublicApplyFormData {
  jobVacancyId: number;
  fullName: string;
  email: string;
  phone: string | null;
  yearsOfExperience: number | null;
  coverLetter: string | null;
  cvFile: File;
}

export interface PublicApplyResultDto {
  applicationReference: string;
  vacancyCode: string;
  vacancyTitleEn: string;
  appliedOn: string;
}
