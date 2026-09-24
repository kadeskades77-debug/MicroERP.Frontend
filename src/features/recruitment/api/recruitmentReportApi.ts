import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  ApplicationPipelineReportDto,
  CandidateReportDto,
  HiringReportDto,
  InterviewReportDto,
  OfferReportDto,
  RecruitmentDashboardDto,
  RecruitmentPagedRequest,
  RecruitmentReportFilterDto,
  RecruitmentReportType,
  RecruitmentSummaryDto,
  VacancyReportDto,
} from "../types/report.types";
import {
  normalizeApplicationStatus,
  normalizeCandidateSource,
  normalizeEmploymentType,
  normalizeInterviewStatus,
  normalizeInterviewType,
  normalizeOfferStatus,
  normalizeRecommendation,
  normalizeVacancyStatus,
} from "../utils/normalize";

type ReportPagedData<T> = {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
};

export interface ReportExportFile {
  blob: Blob;
  filename?: string;
}

function filterParams(filter?: RecruitmentReportFilterDto) {
  return {
    dateFrom: filter?.dateFrom ?? undefined,
    dateTo: filter?.dateTo ?? undefined,
    vacancyId: filter?.vacancyId ?? undefined,
    departmentId: filter?.departmentId ?? undefined,
    positionId: filter?.positionId ?? undefined,
    recruiterEmployeeId: filter?.recruiterEmployeeId ?? undefined,
    hiringManagerEmployeeId: filter?.hiringManagerEmployeeId ?? undefined,
    candidateId: filter?.candidateId ?? undefined,
    candidateSource: filter?.candidateSource ?? undefined,
    applicationStatus: filter?.applicationStatus ?? undefined,
    interviewStatus: filter?.interviewStatus ?? undefined,
    offerStatus: filter?.offerStatus ?? undefined,
  };
}

function pageParams(request?: RecruitmentPagedRequest) {
  return {
    pageNumber: request?.pageNumber ?? 1,
    pageSize: request?.pageSize ?? 20,
    search: request?.search ?? undefined,
    sortBy: request?.sortBy ?? undefined,
    descending: request?.descending ?? undefined,
  };
}

function normalizeVacancy(dto: VacancyReportDto): VacancyReportDto {
  return {
    ...dto,
    status: normalizeVacancyStatus(dto.status),
    employmentType: normalizeEmploymentType(dto.employmentType),
  };
}

function normalizeCandidate(dto: CandidateReportDto): CandidateReportDto {
  return {
    ...dto,
    source: normalizeCandidateSource(dto.source),
    latestApplicationStatus:
      dto.latestApplicationStatus == null
        ? null
        : normalizeApplicationStatus(dto.latestApplicationStatus),
  };
}

function normalizeInterview(dto: InterviewReportDto): InterviewReportDto {
  return {
    ...dto,
    interviewType: normalizeInterviewType(dto.interviewType),
    status: normalizeInterviewStatus(dto.status),
    recommendation:
      dto.recommendation == null
        ? null
        : normalizeRecommendation(dto.recommendation),
  };
}

function normalizeOffer(dto: OfferReportDto): OfferReportDto {
  return {
    ...dto,
    status: normalizeOfferStatus(dto.status),
  };
}

function normalizePagedVacancies(
  result: ApiResult<ReportPagedData<VacancyReportDto>>,
): ApiResult<ReportPagedData<VacancyReportDto>> {
  if (!result.data) return result;
  return {
    ...result,
    data: {
      ...result.data,
      items: result.data.items.map(normalizeVacancy),
    },
  };
}

function normalizePagedCandidates(
  result: ApiResult<ReportPagedData<CandidateReportDto>>,
): ApiResult<ReportPagedData<CandidateReportDto>> {
  if (!result.data) return result;
  return {
    ...result,
    data: {
      ...result.data,
      items: result.data.items.map(normalizeCandidate),
    },
  };
}

function normalizePagedInterviews(
  result: ApiResult<ReportPagedData<InterviewReportDto>>,
): ApiResult<ReportPagedData<InterviewReportDto>> {
  if (!result.data) return result;
  return {
    ...result,
    data: {
      ...result.data,
      items: result.data.items.map(normalizeInterview),
    },
  };
}

function normalizePagedOffers(
  result: ApiResult<ReportPagedData<OfferReportDto>>,
): ApiResult<ReportPagedData<OfferReportDto>> {
  if (!result.data) return result;
  return {
    ...result,
    data: {
      ...result.data,
      items: result.data.items.map(normalizeOffer),
    },
  };
}

function parseFilename(header: unknown): string | undefined {
  if (typeof header !== "string" || header.length === 0) return undefined;
  const utf8Match = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1]);
    } catch {
      return utf8Match[1];
    }
  }
  const match = header.match(/filename="?([^";]+)"?/i);
  return match?.[1];
}

async function fetchExportFile(
  path: string,
  filter?: RecruitmentReportFilterDto,
): Promise<ReportExportFile> {
  const response = await apiClient.get<Blob>(path, {
    params: filterParams(filter),
    responseType: "blob",
  });
  return {
    blob: response.data,
    filename: parseFilename(response.headers["content-disposition"]),
  };
}

export async function getRecruitmentDashboard(): Promise<
  ApiResult<RecruitmentDashboardDto>
> {
  const response = await apiClient.get<ApiResult<RecruitmentDashboardDto>>(
    "/RecruitmentReport/dashboard",
  );
  return response.data;
}

export async function getRecruitmentSummary(
  filter?: RecruitmentReportFilterDto,
): Promise<ApiResult<RecruitmentSummaryDto>> {
  const response = await apiClient.get<ApiResult<RecruitmentSummaryDto>>(
    "/RecruitmentReport/summary",
    { params: filterParams(filter) },
  );
  return response.data;
}

export async function getVacancyReport(
  filter?: RecruitmentReportFilterDto,
  request?: RecruitmentPagedRequest,
): Promise<ApiResult<ReportPagedData<VacancyReportDto>>> {
  const response = await apiClient.get<
    ApiResult<ReportPagedData<VacancyReportDto>>
  >("/RecruitmentReport/vacancies", {
    params: { ...filterParams(filter), ...pageParams(request) },
  });
  return normalizePagedVacancies(response.data);
}

export async function getCandidateReport(
  filter?: RecruitmentReportFilterDto,
  request?: RecruitmentPagedRequest,
): Promise<ApiResult<ReportPagedData<CandidateReportDto>>> {
  const response = await apiClient.get<
    ApiResult<ReportPagedData<CandidateReportDto>>
  >("/RecruitmentReport/candidates", {
    params: { ...filterParams(filter), ...pageParams(request) },
  });
  return normalizePagedCandidates(response.data);
}

export async function getApplicationPipelineReport(
  filter?: RecruitmentReportFilterDto,
): Promise<ApiResult<ApplicationPipelineReportDto>> {
  const response = await apiClient.get<
    ApiResult<ApplicationPipelineReportDto>
  >("/RecruitmentReport/applications", {
    params: filterParams(filter),
  });
  return response.data;
}

export async function getInterviewReport(
  filter?: RecruitmentReportFilterDto,
  request?: RecruitmentPagedRequest,
): Promise<ApiResult<ReportPagedData<InterviewReportDto>>> {
  const response = await apiClient.get<
    ApiResult<ReportPagedData<InterviewReportDto>>
  >("/RecruitmentReport/interviews", {
    params: { ...filterParams(filter), ...pageParams(request) },
  });
  return normalizePagedInterviews(response.data);
}

export async function getOfferReport(
  filter?: RecruitmentReportFilterDto,
  request?: RecruitmentPagedRequest,
): Promise<ApiResult<ReportPagedData<OfferReportDto>>> {
  const response = await apiClient.get<
    ApiResult<ReportPagedData<OfferReportDto>>
  >("/RecruitmentReport/offers", {
    params: { ...filterParams(filter), ...pageParams(request) },
  });
  return normalizePagedOffers(response.data);
}

export async function getHiringReport(
  filter?: RecruitmentReportFilterDto,
  request?: RecruitmentPagedRequest,
): Promise<ApiResult<ReportPagedData<HiringReportDto>>> {
  const response = await apiClient.get<
    ApiResult<ReportPagedData<HiringReportDto>>
  >("/RecruitmentReport/hiring", {
    params: { ...filterParams(filter), ...pageParams(request) },
  });
  return response.data;
}

const REPORT_PATHS: Record<RecruitmentReportType, string> = {
  vacancies: "/RecruitmentReport/vacancies",
  candidates: "/RecruitmentReport/candidates",
  applications: "/RecruitmentReport/applications",
  interviews: "/RecruitmentReport/interviews",
  offers: "/RecruitmentReport/offers",
  hiring: "/RecruitmentReport/hiring",
};

export async function exportRecruitmentReportExcel(
  type: RecruitmentReportType,
  filter?: RecruitmentReportFilterDto,
): Promise<ReportExportFile> {
  return fetchExportFile(`${REPORT_PATHS[type]}/export`, filter);
}

export async function exportRecruitmentReportPdf(
  type: RecruitmentReportType,
  filter?: RecruitmentReportFilterDto,
): Promise<ReportExportFile> {
  return fetchExportFile(`${REPORT_PATHS[type]}/pdf`, filter);
}
