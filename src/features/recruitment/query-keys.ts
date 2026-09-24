import type {
  JobApplicationFilterDto,
} from "./types/application.types";
import type { CandidateFilterDto } from "./types/candidate.types";
import type { InterviewFilterDto } from "./types/interview.types";
import type { JobOfferFilterDto } from "./types/offer.types";
import type {
  RecruitmentPagedRequest,
  RecruitmentReportFilterDto,
  RecruitmentReportType,
} from "./types/report.types";
import type { JobVacancyFilterDto } from "./types/vacancy.types";

export const recruitmentKeys = {
  all: ["recruitment"] as const,

  vacancies: () => [...recruitmentKeys.all, "vacancies"] as const,
  vacancyLists: () => [...recruitmentKeys.vacancies(), "lists"] as const,
  vacancyList: (filters: JobVacancyFilterDto) =>
    [...recruitmentKeys.vacancyLists(), filters] as const,
  vacancyDeleted: (filters?: JobVacancyFilterDto) =>
    [...recruitmentKeys.vacancies(), "deleted", filters ?? {}] as const,
  vacancyDetail: (id: number) =>
    [...recruitmentKeys.vacancies(), "detail", id] as const,

  candidates: () => [...recruitmentKeys.all, "candidates"] as const,
  candidateLists: () => [...recruitmentKeys.candidates(), "lists"] as const,
  candidateList: (filters: CandidateFilterDto) =>
    [...recruitmentKeys.candidateLists(), filters] as const,
  candidateDeleted: (filters?: CandidateFilterDto) =>
    [...recruitmentKeys.candidates(), "deleted", filters ?? {}] as const,
  candidateDetail: (id: number) =>
    [...recruitmentKeys.candidates(), "detail", id] as const,
  candidateApplications: (
    candidateId: number,
    filters?: JobApplicationFilterDto,
  ) =>
    [
      ...recruitmentKeys.candidates(),
      "applications",
      candidateId,
      filters ?? {},
    ] as const,

  applications: () => [...recruitmentKeys.all, "applications"] as const,
  applicationLists: () =>
    [...recruitmentKeys.applications(), "lists"] as const,
  applicationList: (filters: JobApplicationFilterDto) =>
    [...recruitmentKeys.applicationLists(), filters] as const,
  applicationDetail: (id: number) =>
    [...recruitmentKeys.applications(), "detail", id] as const,

  interviews: () => [...recruitmentKeys.all, "interviews"] as const,
  interviewLists: () => [...recruitmentKeys.interviews(), "lists"] as const,
  interviewList: (filters: InterviewFilterDto) =>
    [...recruitmentKeys.interviewLists(), filters] as const,
  interviewDetail: (id: number) =>
    [...recruitmentKeys.interviews(), "detail", id] as const,
  interviewsByApplication: (
    applicationId: number,
    filters?: InterviewFilterDto,
  ) =>
    [
      ...recruitmentKeys.interviews(),
      "byApplication",
      applicationId,
      filters ?? {},
    ] as const,

  evaluations: () => [...recruitmentKeys.all, "evaluations"] as const,
  evaluationDetail: (id: number) =>
    [...recruitmentKeys.evaluations(), "detail", id] as const,
  evaluationByInterview: (interviewId: number) =>
    [...recruitmentKeys.evaluations(), "byInterview", interviewId] as const,

  offers: () => [...recruitmentKeys.all, "offers"] as const,
  offerLists: () => [...recruitmentKeys.offers(), "lists"] as const,
  offerList: (filters: JobOfferFilterDto) =>
    [...recruitmentKeys.offerLists(), filters] as const,
  offerDetail: (id: number) =>
    [...recruitmentKeys.offers(), "detail", id] as const,
  offersByApplication: (
    applicationId: number,
    filters?: JobOfferFilterDto,
  ) =>
    [
      ...recruitmentKeys.offers(),
      "byApplication",
      applicationId,
      filters ?? {},
    ] as const,

  reports: () => [...recruitmentKeys.all, "reports"] as const,
  report: (
    type: RecruitmentReportType,
    filter: RecruitmentReportFilterDto,
    page: RecruitmentPagedRequest,
  ) => [...recruitmentKeys.reports(), type, filter, page] as const,
  reportSummary: (filter: RecruitmentReportFilterDto) =>
    [...recruitmentKeys.reports(), "summary", filter] as const,
  dashboard: () => [...recruitmentKeys.reports(), "dashboard"] as const,
} as const;
