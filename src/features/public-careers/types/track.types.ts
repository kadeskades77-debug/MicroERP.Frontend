import type { ApplicationStatus } from "../../recruitment/types/recruitment.enums";

export type TrackStep = "request" | "verify" | "result";

/**
 * Request body for `POST /PublicJobPortal/tracking/challenges`.
 * Mirrors backend `PublicTrackingChallengeRequestDto`.
 */
export interface PublicTrackingChallengeRequestDto {
  applicationReference: string;
  email: string;
}

/**
 * Request body for `POST /PublicJobPortal/tracking/verify`.
 * Mirrors backend `PublicTrackingChallengeVerifyDto`.
 */
export interface PublicTrackingChallengeVerifyDto {
  applicationReference: string;
  email: string;
  code: string;
}

/**
 * Safe status snapshot returned by a successful verification.
 * Mirrors backend `PublicApplicationStatusDto`.
 */
export interface PublicApplicationStatusDto {
  applicationReference: string;
  vacancyTitleEn: string;
  status: ApplicationStatus;
  appliedOn: string;
}
