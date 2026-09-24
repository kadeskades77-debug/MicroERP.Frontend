import type {
  ApplicationStatus,
  CandidateSource,
  EmploymentType,
  InterviewRecommendation,
  InterviewStatus,
  InterviewType,
  OfferStatus,
  VacancyStatus,
} from "./recruitment.enums";

export interface RecruitmentReportFilterDto {
  dateFrom?: string | null;
  dateTo?: string | null;
  vacancyId?: number | null;
  departmentId?: number | null;
  positionId?: number | null;
  recruiterEmployeeId?: number | null;
  hiringManagerEmployeeId?: number | null;
  candidateId?: number | null;
  candidateSource?: CandidateSource | null;
  applicationStatus?: ApplicationStatus | null;
  interviewStatus?: InterviewStatus | null;
  offerStatus?: OfferStatus | null;
}

export interface RecruitmentPagedRequest {
  pageNumber: number;
  pageSize: number;
  search?: string;
  sortBy?: string;
  descending?: boolean;
}

export interface RecruitmentDashboardDto {
  openVacancies: number;
  totalCandidates: number;
  totalApplications: number;
  totalInterviews: number;
  pendingOffers: number;
  totalHires: number;
  averageTimeToHireDays: number | null;
  applicationToHireConversionRate: number;
}

export interface VacancyReportDto {
  vacancyId: number;
  code: string;
  title: string;
  department: string | null;
  position: string | null;
  employmentType: EmploymentType;
  numberOfOpenings: number;
  status: VacancyStatus;
  publishedOn: string | null;
  closedOn: string | null;
  expiresOn: string | null;
  hiringManager: string | null;
  recruiter: string | null;
  applicationCount: number;
  interviewingCount: number;
  offerCount: number;
  hiredCount: number;
}

export interface CandidateReportDto {
  candidateId: number;
  fullName: string;
  email: string | null;
  phone: string | null;
  currentTitle: string | null;
  source: CandidateSource;
  yearsOfExperience: number;
  expectedSalary: number | null;
  applicationCount: number;
  activeApplicationCount: number;
  hiredApplicationCount: number;
  rejectedApplicationCount: number;
  latestApplicationStatus: ApplicationStatus | null;
  createdOn: string;
}

export interface ApplicationPipelineReportDto {
  submitted: number;
  screening: number;
  interviewing: number;
  offer: number;
  hired: number;
  rejected: number;
  withdrawn: number;
  cancelled: number;
  total: number;
}

export interface InterviewReportDto {
  interviewId: number;
  candidateName: string;
  vacancyTitle: string | null;
  interviewType: InterviewType;
  interviewerName: string | null;
  scheduledOn: string;
  durationMinutes: number;
  status: InterviewStatus;
  roundNumber: number;
  completedOn: string | null;
  hasEvaluation: boolean;
  recommendation: InterviewRecommendation | null;
}

export interface OfferReportDto {
  offerId: number;
  candidateName: string;
  vacancyTitle: string | null;
  jobApplicationId: number;
  salary: number;
  startDate: string;
  expiryDate: string | null;
  status: OfferStatus;
  sentOn: string | null;
  decisionDate: string | null;
  decisionNotes: string | null;
}

export interface HiringReportDto {
  candidateName: string;
  vacancyTitle: string | null;
  departmentName: string | null;
  positionName: string | null;
  employeeId: number | null;
  hireDate: string | null;
  hireSalary: number | null;
  jobApplicationId: number;
  offerId: number | null;
  recruiterName: string | null;
  hiringManagerName: string | null;
}

export interface RecruitmentSummaryDto {
  totalVacancies: number;
  publishedVacancies: number;
  closedVacancies: number;
  totalCandidates: number;
  totalApplications: number;
  submittedApplications: number;
  screeningApplications: number;
  interviewingApplications: number;
  offerApplications: number;
  hiredApplications: number;
  rejectedApplications: number;
  withdrawnApplications: number;
  cancelledApplications: number;
  totalInterviews: number;
  completedInterviews: number;
  cancelledInterviews: number;
  noShowInterviews: number;
  totalOffers: number;
  sentOffers: number;
  acceptedOffers: number;
  rejectedOffers: number;
  withdrawnOffers: number;
  expiredOffers: number;
  totalHires: number;
}

export type RecruitmentReportType =
  | "vacancies"
  | "candidates"
  | "applications"
  | "interviews"
  | "offers"
  | "hiring";

export type RecruitmentReportRow =
  | VacancyReportDto
  | CandidateReportDto
  | InterviewReportDto
  | OfferReportDto
  | HiringReportDto;
