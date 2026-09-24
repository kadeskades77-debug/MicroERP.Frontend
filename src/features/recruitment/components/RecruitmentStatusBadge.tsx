import { StatusBadge } from "../../../components";
import { useTranslation } from "../../../app/i18n";
import {
  getApplicationStatusKey,
  getApplicationStatusVariant,
  getCandidateSourceKey,
  getEmploymentTypeKey,
  getInterviewStatusKey,
  getInterviewStatusVariant,
  getInterviewTypeKey,
  getOfferStatusKey,
  getOfferStatusVariant,
  getRecommendationKey,
  getScreeningResultKey,
  getScreeningResultVariant,
  getVacancyStatusKey,
  getVacancyStatusVariant,
  type RecruitmentBadgeVariant,
} from "../utils/statusMaps";

export type RecruitmentStatusKind =
  | "vacancy"
  | "application"
  | "screening"
  | "interview"
  | "interviewType"
  | "offer"
  | "source"
  | "employmentType"
  | "recommendation";

interface RecruitmentStatusBadgeProps {
  kind: RecruitmentStatusKind;
  value: number;
}

function resolveKey(
  kind: RecruitmentStatusKind,
  value: number,
): string | null {
  switch (kind) {
    case "vacancy":
      return getVacancyStatusKey(value);
    case "application":
      return getApplicationStatusKey(value);
    case "screening":
      return getScreeningResultKey(value);
    case "interview":
      return getInterviewStatusKey(value);
    case "interviewType":
      return getInterviewTypeKey(value);
    case "offer":
      return getOfferStatusKey(value);
    case "source":
      return getCandidateSourceKey(value);
    case "employmentType":
      return getEmploymentTypeKey(value);
    case "recommendation":
      return getRecommendationKey(value);
    default:
      return null;
  }
}

function resolveVariant(
  kind: RecruitmentStatusKind,
  value: number,
): RecruitmentBadgeVariant {
  switch (kind) {
    case "vacancy":
      return getVacancyStatusVariant(value);
    case "application":
      return getApplicationStatusVariant(value);
    case "screening":
      return getScreeningResultVariant(value);
    case "interview":
      return getInterviewStatusVariant(value);
    case "offer":
      return getOfferStatusVariant(value);
    default:
      return "default";
  }
}

export function RecruitmentStatusBadge({
  kind,
  value,
}: RecruitmentStatusBadgeProps) {
  const { t } = useTranslation();
  const labelKey = resolveKey(kind, value);

  if (!labelKey) {
    return <StatusBadge label="—" variant="default" />;
  }

  return (
    <StatusBadge
      label={t(labelKey)}
      variant={resolveVariant(kind, value)}
    />
  );
}
