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

type EnumMap = Record<string, number>;

function parseEnumValue(
  value: string | number | null | undefined,
  enumMap: EnumMap,
): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string") {
    if (Object.prototype.hasOwnProperty.call(enumMap, value)) {
      return enumMap[value];
    }
    const numeric = Number(value);
    if (value.trim() !== "" && Number.isFinite(numeric)) {
      return numeric;
    }
  }
  return null;
}

function coerce<T extends number>(
  value: string | number | null | undefined,
  enumMap: EnumMap,
): T {
  const parsed = parseEnumValue(value, enumMap);
  return (parsed ?? 0) as T;
}

export function normalizeVacancyStatus(
  value: string | number | null | undefined,
): VacancyStatus {
  return coerce<VacancyStatus>(value, VacancyStatus);
}

export function normalizeEmploymentType(
  value: string | number | null | undefined,
): EmploymentType {
  return coerce<EmploymentType>(value, EmploymentType);
}

export function normalizeCandidateSource(
  value: string | number | null | undefined,
): CandidateSource {
  return coerce<CandidateSource>(value, CandidateSource);
}

export function normalizeApplicationStatus(
  value: string | number | null | undefined,
): ApplicationStatus {
  return coerce<ApplicationStatus>(value, ApplicationStatus);
}

export function normalizeScreeningResult(
  value: string | number | null | undefined,
): ScreeningResult {
  return coerce<ScreeningResult>(value, ScreeningResult);
}

export function normalizeInterviewStatus(
  value: string | number | null | undefined,
): InterviewStatus {
  return coerce<InterviewStatus>(value, InterviewStatus);
}

export function normalizeInterviewType(
  value: string | number | null | undefined,
): InterviewType {
  return coerce<InterviewType>(value, InterviewType);
}

export function normalizeRecommendation(
  value: string | number | null | undefined,
): InterviewRecommendation {
  return coerce<InterviewRecommendation>(value, InterviewRecommendation);
}

export function normalizeOfferStatus(
  value: string | number | null | undefined,
): OfferStatus {
  return coerce<OfferStatus>(value, OfferStatus);
}
