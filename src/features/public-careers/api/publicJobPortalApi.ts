import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  PublicApplyFormData,
  PublicApplyResultDto,
  PublicJobVacancyDetailDto,
  PublicJobVacancyListFilter,
  PublicJobVacancyListResult,
} from "../types/publicCareers.types";
import type {
  PublicApplicationStatusDto,
  PublicTrackingChallengeRequestDto,
  PublicTrackingChallengeVerifyDto,
} from "../types/track.types";

function vacancyListParams(filters?: PublicJobVacancyListFilter) {
  return {
    search: filters?.search,
    pageNumber: filters?.pageNumber ?? 1,
    pageSize: filters?.pageSize ?? 20,
  };
}

export async function getPublicJobVacancies(
  filters?: PublicJobVacancyListFilter,
): Promise<ApiResult<PublicJobVacancyListResult>> {
  const response =
    await apiClient.get<ApiResult<PublicJobVacancyListResult>>(
      "/PublicJobPortal/vacancies",
      { params: vacancyListParams(filters) },
    );
  return response.data;
}

export async function getPublicJobVacancy(
  id: number,
): Promise<ApiResult<PublicJobVacancyDetailDto>> {
  const response = await apiClient.get<
    ApiResult<PublicJobVacancyDetailDto>
  >(`/PublicJobPortal/vacancies/${id}`);
  return response.data;
}

export async function submitPublicJobApplication(
  data: PublicApplyFormData,
): Promise<ApiResult<PublicApplyResultDto>> {
  const formData = new FormData();

  formData.append("JobVacancyId", String(data.jobVacancyId));
  formData.append("FullName", data.fullName);
  formData.append("Email", data.email);

  if (data.phone !== null && data.phone !== undefined) {
    formData.append("Phone", data.phone);
  }

  if (data.yearsOfExperience !== null && data.yearsOfExperience !== undefined) {
    formData.append("YearsOfExperience", String(data.yearsOfExperience));
  }

  if (data.coverLetter !== null && data.coverLetter !== undefined) {
    formData.append("CoverLetter", data.coverLetter);
  }

  formData.append("CvFile", data.cvFile);

  const response = await apiClient.post<
    ApiResult<PublicApplyResultDto>
  >("/PublicJobPortal/applications", formData);

  return response.data;
}

/**
 * Requests a tracking verification code by email.
 *
 * The backend always returns the same generic confirmation payload for
 * known and unknown application/email pairs, so callers must not treat a
 * success response as proof that the application exists.
 */
export async function requestPublicTrackingChallenge(
  data: PublicTrackingChallengeRequestDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    "/PublicJobPortal/tracking/challenges",
    {
      applicationReference: data.applicationReference,
      email: data.email,
    },
  );
  return response.data;
}

/**
 * Verifies a tracking challenge code and returns the safe status snapshot.
 *
 * Every verification failure returns one generic backend message; callers
 * must not attempt to distinguish expiry, attempt limits, or unknown
 * applications from the response body.
 */
export async function verifyPublicTrackingChallenge(
  data: PublicTrackingChallengeVerifyDto,
): Promise<ApiResult<PublicApplicationStatusDto>> {
  const response = await apiClient.post<
    ApiResult<PublicApplicationStatusDto>
  >("/PublicJobPortal/tracking/verify", {
    applicationReference: data.applicationReference,
    email: data.email,
    code: data.code,
  });
  return response.data;
}
