import { useQuery } from "@tanstack/react-query";

import {
  getApplicationPipelineReport,
  getCandidateReport,
  getHiringReport,
  getInterviewReport,
  getOfferReport,
  getRecruitmentDashboard,
  getRecruitmentSummary,
  getVacancyReport,
} from "../api/recruitmentReportApi";
import { recruitmentKeys } from "../query-keys";
import type {
  ApplicationPipelineReportDto,
  CandidateReportDto,
  HiringReportDto,
  InterviewReportDto,
  OfferReportDto,
  RecruitmentDashboardDto,
  RecruitmentPagedRequest,
  RecruitmentReportFilterDto,
  RecruitmentSummaryDto,
  VacancyReportDto,
} from "../types/report.types";

export function useRecruitmentDashboard() {
  return useQuery({
    queryKey: recruitmentKeys.dashboard(),
    queryFn: getRecruitmentDashboard,
  });
}

export function useRecruitmentSummary(filter: RecruitmentReportFilterDto) {
  return useQuery({
    queryKey: recruitmentKeys.reportSummary(filter),
    queryFn: () => getRecruitmentSummary(filter),
  });
}

interface ReportQueryOptions {
  enabled?: boolean;
}

export function useVacancyReport(
  filter: RecruitmentReportFilterDto,
  request: RecruitmentPagedRequest,
  options?: ReportQueryOptions,
) {
  return useQuery({
    queryKey: recruitmentKeys.report("vacancies", filter, request),
    queryFn: () => getVacancyReport(filter, request),
    enabled: options?.enabled ?? true,
  });
}

export function useCandidateReport(
  filter: RecruitmentReportFilterDto,
  request: RecruitmentPagedRequest,
  options?: ReportQueryOptions,
) {
  return useQuery({
    queryKey: recruitmentKeys.report("candidates", filter, request),
    queryFn: () => getCandidateReport(filter, request),
    enabled: options?.enabled ?? true,
  });
}

export function useApplicationPipelineReport(
  filter: RecruitmentReportFilterDto,
  options?: ReportQueryOptions,
) {
  return useQuery({
    queryKey: recruitmentKeys.report(
      "applications",
      filter,
      { pageNumber: 1, pageSize: 0 },
    ),
    queryFn: () => getApplicationPipelineReport(filter),
    enabled: options?.enabled ?? true,
  });
}

export function useInterviewReport(
  filter: RecruitmentReportFilterDto,
  request: RecruitmentPagedRequest,
  options?: ReportQueryOptions,
) {
  return useQuery({
    queryKey: recruitmentKeys.report("interviews", filter, request),
    queryFn: () => getInterviewReport(filter, request),
    enabled: options?.enabled ?? true,
  });
}

export function useOfferReport(
  filter: RecruitmentReportFilterDto,
  request: RecruitmentPagedRequest,
  options?: ReportQueryOptions,
) {
  return useQuery({
    queryKey: recruitmentKeys.report("offers", filter, request),
    queryFn: () => getOfferReport(filter, request),
    enabled: options?.enabled ?? true,
  });
}

export function useHiringReport(
  filter: RecruitmentReportFilterDto,
  request: RecruitmentPagedRequest,
  options?: ReportQueryOptions,
) {
  return useQuery({
    queryKey: recruitmentKeys.report("hiring", filter, request),
    queryFn: () => getHiringReport(filter, request),
    enabled: options?.enabled ?? true,
  });
}

export type {
  ApplicationPipelineReportDto,
  CandidateReportDto,
  HiringReportDto,
  InterviewReportDto,
  OfferReportDto,
  RecruitmentDashboardDto,
  RecruitmentSummaryDto,
  VacancyReportDto,
};
