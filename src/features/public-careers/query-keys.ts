import type { PublicJobVacancyListFilter } from "./types/publicCareers.types";

export const publicCareersKeys = {
  all: ["publicCareers"] as const,

  vacancies: () => [...publicCareersKeys.all, "vacancies"] as const,
  vacancyLists: () => [...publicCareersKeys.vacancies(), "lists"] as const,
  vacancyList: (filters?: PublicJobVacancyListFilter) =>
    [...publicCareersKeys.vacancyLists(), filters ?? {}] as const,
  vacancyDetail: (id: number) =>
    [...publicCareersKeys.vacancies(), "detail", id] as const,

  applications: () => [...publicCareersKeys.all, "applications"] as const,
  applicationSubmit: () =>
    [...publicCareersKeys.applications(), "submit"] as const,
} as const;
