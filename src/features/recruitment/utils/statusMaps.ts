import {
  APPLICATION_STATUS_KEYS,
  CANDIDATE_SOURCE_KEYS,
  EMPLOYMENT_TYPE_KEYS,
  INTERVIEW_STATUS_KEYS,
  INTERVIEW_TYPE_KEYS,
  OFFER_STATUS_KEYS,
  RECOMMENDATION_KEYS,
  SCREENING_RESULT_KEYS,
  VACANCY_STATUS_KEYS,
} from "../constants/recruitmentConstants";
import {
  ApplicationStatus,
  InterviewStatus,
  OfferStatus,
  VacancyStatus,
} from "../types/recruitment.enums";

export type RecruitmentBadgeVariant =
  | "default"
  | "info"
  | "success"
  | "warning"
  | "danger"
  | "active";

function keyOf(
  map: Record<number, string>,
  value: number,
): string | null {
  return map[value] ?? null;
}

export function getVacancyStatusKey(status: number): string | null {
  return keyOf(VACANCY_STATUS_KEYS, status);
}

export function getVacancyStatusVariant(
  status: number,
): RecruitmentBadgeVariant {
  switch (status) {
    case VacancyStatus.Draft:
      return "info";
    case VacancyStatus.Published:
      return "success";
    case VacancyStatus.OnHold:
      return "warning";
    case VacancyStatus.Closed:
      return "default";
    case VacancyStatus.Cancelled:
      return "danger";
    default:
      return "default";
  }
}

export function getApplicationStatusKey(status: number): string | null {
  return keyOf(APPLICATION_STATUS_KEYS, status);
}

export function getApplicationStatusVariant(
  status: number,
): RecruitmentBadgeVariant {
  switch (status) {
    case ApplicationStatus.Submitted:
      return "info";
    case ApplicationStatus.Screening:
      return "warning";
    case ApplicationStatus.Interviewing:
      return "active";
    case ApplicationStatus.Offer:
      return "info";
    case ApplicationStatus.Hired:
      return "success";
    case ApplicationStatus.Rejected:
      return "danger";
    case ApplicationStatus.Withdrawn:
      return "default";
    case ApplicationStatus.Cancelled:
      return "default";
    default:
      return "default";
  }
}

export function getScreeningResultKey(result: number): string | null {
  return keyOf(SCREENING_RESULT_KEYS, result);
}

export function getScreeningResultVariant(
  result: number,
): RecruitmentBadgeVariant {
  switch (result) {
    case 1:
      return "success";
    case 2:
      return "danger";
    case 3:
      return "warning";
    default:
      return "default";
  }
}

export function getInterviewStatusKey(status: number): string | null {
  return keyOf(INTERVIEW_STATUS_KEYS, status);
}

export function getInterviewStatusVariant(
  status: number,
): RecruitmentBadgeVariant {
  switch (status) {
    case InterviewStatus.Scheduled:
      return "info";
    case InterviewStatus.Completed:
      return "success";
    case InterviewStatus.Cancelled:
      return "default";
    case InterviewStatus.NoShow:
      return "danger";
    default:
      return "default";
  }
}

export function getInterviewTypeKey(type: number): string | null {
  return keyOf(INTERVIEW_TYPE_KEYS, type);
}

export function getOfferStatusKey(status: number): string | null {
  return keyOf(OFFER_STATUS_KEYS, status);
}

export function getOfferStatusVariant(
  status: number,
): RecruitmentBadgeVariant {
  switch (status) {
    case OfferStatus.Draft:
      return "info";
    case OfferStatus.Sent:
      return "warning";
    case OfferStatus.Accepted:
      return "success";
    case OfferStatus.Rejected:
      return "danger";
    case OfferStatus.Withdrawn:
      return "default";
    case OfferStatus.Expired:
      return "danger";
    default:
      return "default";
  }
}

export function getCandidateSourceKey(source: number): string | null {
  return keyOf(CANDIDATE_SOURCE_KEYS, source);
}

export function getEmploymentTypeKey(type: number): string | null {
  return keyOf(EMPLOYMENT_TYPE_KEYS, type);
}

export function getRecommendationKey(recommendation: number): string | null {
  return keyOf(RECOMMENDATION_KEYS, recommendation);
}
