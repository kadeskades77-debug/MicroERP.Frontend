import { useMutation, useQuery } from "@tanstack/react-query";

import {
  getPublicJobVacancies,
  getPublicJobVacancy,
  submitPublicJobApplication,
} from "../api/publicJobPortalApi";
import { publicCareersKeys } from "../query-keys";
import type {
  PublicApplyFormData,
  PublicJobVacancyListFilter,
} from "../types/publicCareers.types";

export function usePublicJobVacancies(filters?: PublicJobVacancyListFilter) {
  return useQuery({
    queryKey: publicCareersKeys.vacancyList(filters),
    queryFn: () => getPublicJobVacancies(filters),
  });
}

export function usePublicJobVacancy(id: number) {
  return useQuery({
    queryKey: publicCareersKeys.vacancyDetail(id),
    queryFn: () => getPublicJobVacancy(id),
    enabled: id > 0,
  });
}

export function useSubmitPublicJobApplication() {
  return useMutation({
    mutationFn: (data: PublicApplyFormData) =>
      submitPublicJobApplication(data),
  });
}
