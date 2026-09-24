import {
  ApplicationStatus,
  CandidateSource,
  EmploymentType,
  InterviewRecommendation,
  InterviewStatus,
  InterviewType,
  OfferStatus,
  ScreeningResult,
  VacancyStatus,
} from "../types/recruitment.enums";

export const VACANCY_STATUS_KEYS: Record<number, string> = {
  [VacancyStatus.Draft]: "recruitment.statuses.vacancy.draft",
  [VacancyStatus.Published]: "recruitment.statuses.vacancy.published",
  [VacancyStatus.OnHold]: "recruitment.statuses.vacancy.onHold",
  [VacancyStatus.Closed]: "recruitment.statuses.vacancy.closed",
  [VacancyStatus.Cancelled]: "recruitment.statuses.vacancy.cancelled",
};

export const APPLICATION_STATUS_KEYS: Record<number, string> = {
  [ApplicationStatus.Submitted]:
    "recruitment.statuses.application.submitted",
  [ApplicationStatus.Screening]:
    "recruitment.statuses.application.screening",
  [ApplicationStatus.Interviewing]:
    "recruitment.statuses.application.interviewing",
  [ApplicationStatus.Offer]: "recruitment.statuses.application.offer",
  [ApplicationStatus.Hired]: "recruitment.statuses.application.hired",
  [ApplicationStatus.Rejected]:
    "recruitment.statuses.application.rejected",
  [ApplicationStatus.Withdrawn]:
    "recruitment.statuses.application.withdrawn",
  [ApplicationStatus.Cancelled]:
    "recruitment.statuses.application.cancelled",
};

export const SCREENING_RESULT_KEYS: Record<number, string> = {
  [ScreeningResult.None]: "recruitment.statuses.screeningResult.none",
  [ScreeningResult.Passed]: "recruitment.statuses.screeningResult.passed",
  [ScreeningResult.Rejected]:
    "recruitment.statuses.screeningResult.rejected",
  [ScreeningResult.OnHold]: "recruitment.statuses.screeningResult.onHold",
};

export const INTERVIEW_STATUS_KEYS: Record<number, string> = {
  [InterviewStatus.Scheduled]:
    "recruitment.statuses.interview.scheduled",
  [InterviewStatus.Completed]:
    "recruitment.statuses.interview.completed",
  [InterviewStatus.Cancelled]:
    "recruitment.statuses.interview.cancelled",
  [InterviewStatus.NoShow]: "recruitment.statuses.interview.noShow",
};

export const INTERVIEW_TYPE_KEYS: Record<number, string> = {
  [InterviewType.Phone]: "recruitment.statuses.interviewType.phone",
  [InterviewType.Video]: "recruitment.statuses.interviewType.video",
  [InterviewType.Technical]:
    "recruitment.statuses.interviewType.technical",
  [InterviewType.HiringManager]:
    "recruitment.statuses.interviewType.hiringManager",
  [InterviewType.HR]: "recruitment.statuses.interviewType.hr",
  [InterviewType.Final]: "recruitment.statuses.interviewType.final",
};

export const OFFER_STATUS_KEYS: Record<number, string> = {
  [OfferStatus.Draft]: "recruitment.statuses.offer.draft",
  [OfferStatus.Sent]: "recruitment.statuses.offer.sent",
  [OfferStatus.Accepted]: "recruitment.statuses.offer.accepted",
  [OfferStatus.Rejected]: "recruitment.statuses.offer.rejected",
  [OfferStatus.Withdrawn]: "recruitment.statuses.offer.withdrawn",
  [OfferStatus.Expired]: "recruitment.statuses.offer.expired",
};

export const CANDIDATE_SOURCE_KEYS: Record<number, string> = {
  [CandidateSource.Referral]: "recruitment.statuses.source.referral",
  [CandidateSource.CompanyWebsite]:
    "recruitment.statuses.source.companyWebsite",
  [CandidateSource.JobBoard]: "recruitment.statuses.source.jobBoard",
  [CandidateSource.SocialMedia]:
    "recruitment.statuses.source.socialMedia",
  [CandidateSource.Agency]: "recruitment.statuses.source.agency",
  [CandidateSource.Direct]: "recruitment.statuses.source.direct",
  [CandidateSource.Internal]: "recruitment.statuses.source.internal",
};

export const EMPLOYMENT_TYPE_KEYS: Record<number, string> = {
  [EmploymentType.FullTime]: "recruitment.statuses.employmentType.fullTime",
  [EmploymentType.PartTime]: "recruitment.statuses.employmentType.partTime",
  [EmploymentType.Contract]: "recruitment.statuses.employmentType.contract",
  [EmploymentType.Internship]:
    "recruitment.statuses.employmentType.internship",
};

export const RECOMMENDATION_KEYS: Record<number, string> = {
  [InterviewRecommendation.StrongHire]:
    "recruitment.statuses.recommendation.strongHire",
  [InterviewRecommendation.Hire]:
    "recruitment.statuses.recommendation.hire",
  [InterviewRecommendation.SecondInterview]:
    "recruitment.statuses.recommendation.secondInterview",
  [InterviewRecommendation.NoHire]:
    "recruitment.statuses.recommendation.noHire",
};

function toOptions(
  keys: Record<number, string>,
): Array<{ value: number; labelKey: string }> {
  return Object.entries(keys).map(([value, labelKey]) => ({
    value: Number(value),
    labelKey,
  }));
}

export const VACANCY_STATUS_OPTIONS = toOptions(VACANCY_STATUS_KEYS);
export const APPLICATION_STATUS_OPTIONS = toOptions(
  APPLICATION_STATUS_KEYS,
);
export const SCREENING_RESULT_OPTIONS = toOptions(SCREENING_RESULT_KEYS);
export const INTERVIEW_STATUS_OPTIONS = toOptions(INTERVIEW_STATUS_KEYS);
export const INTERVIEW_TYPE_OPTIONS = toOptions(INTERVIEW_TYPE_KEYS);
export const OFFER_STATUS_OPTIONS = toOptions(OFFER_STATUS_KEYS);
export const CANDIDATE_SOURCE_OPTIONS = toOptions(CANDIDATE_SOURCE_KEYS);
export const EMPLOYMENT_TYPE_OPTIONS = toOptions(EMPLOYMENT_TYPE_KEYS);
export const RECOMMENDATION_OPTIONS = toOptions(RECOMMENDATION_KEYS);
