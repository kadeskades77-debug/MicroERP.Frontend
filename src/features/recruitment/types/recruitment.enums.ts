export const VacancyStatus = {
  Draft: 1,
  Published: 2,
  OnHold: 3,
  Closed: 4,
  Cancelled: 5,
} as const;

export type VacancyStatus =
  (typeof VacancyStatus)[keyof typeof VacancyStatus];

export const EmploymentType = {
  FullTime: 1,
  PartTime: 2,
  Contract: 3,
  Internship: 4,
} as const;

export type EmploymentType =
  (typeof EmploymentType)[keyof typeof EmploymentType];

export const CandidateSource = {
  Referral: 1,
  CompanyWebsite: 2,
  JobBoard: 3,
  SocialMedia: 4,
  Agency: 5,
  Direct: 6,
  Internal: 7,
} as const;

export type CandidateSource =
  (typeof CandidateSource)[keyof typeof CandidateSource];

export const ApplicationStatus = {
  Submitted: 1,
  Screening: 2,
  Interviewing: 3,
  Offer: 4,
  Hired: 5,
  Rejected: 6,
  Withdrawn: 7,
  Cancelled: 8,
} as const;

export type ApplicationStatus =
  (typeof ApplicationStatus)[keyof typeof ApplicationStatus];

export const ScreeningResult = {
  None: 0,
  Passed: 1,
  Rejected: 2,
  OnHold: 3,
} as const;

export type ScreeningResult =
  (typeof ScreeningResult)[keyof typeof ScreeningResult];

export const InterviewStatus = {
  Scheduled: 1,
  Completed: 2,
  Cancelled: 3,
  NoShow: 4,
} as const;

export type InterviewStatus =
  (typeof InterviewStatus)[keyof typeof InterviewStatus];

export const InterviewType = {
  Phone: 1,
  Video: 2,
  Technical: 3,
  HiringManager: 4,
  HR: 5,
  Final: 6,
} as const;

export type InterviewType =
  (typeof InterviewType)[keyof typeof InterviewType];

export const InterviewRecommendation = {
  StrongHire: 1,
  Hire: 2,
  SecondInterview: 3,
  NoHire: 4,
} as const;

export type InterviewRecommendation =
  (typeof InterviewRecommendation)[keyof typeof InterviewRecommendation];

export const OfferStatus = {
  Draft: 1,
  Sent: 2,
  Accepted: 3,
  Rejected: 4,
  Withdrawn: 5,
  Expired: 6,
} as const;

export type OfferStatus =
  (typeof OfferStatus)[keyof typeof OfferStatus];
