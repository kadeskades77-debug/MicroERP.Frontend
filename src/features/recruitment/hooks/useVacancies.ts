import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  closeJobVacancy,
  createJobVacancy,
  deleteJobVacancy,
  getDeletedJobVacancies,
  getJobVacancies,
  getJobVacancy,
  publishJobVacancy,
  restoreJobVacancy,
  updateJobVacancy,
} from "../api/jobVacancyApi";
import { recruitmentKeys } from "../query-keys";
import type {
  CreateJobVacancyDto,
  JobVacancyFilterDto,
  UpdateJobVacancyDto,
} from "../types/vacancy.types";

export function useJobVacancies(filters: JobVacancyFilterDto) {
  return useQuery({
    queryKey: recruitmentKeys.vacancyList(filters),
    queryFn: () => getJobVacancies(filters),
  });
}

export function useDeletedJobVacancies(filters: JobVacancyFilterDto) {
  return useQuery({
    queryKey: recruitmentKeys.vacancyDeleted(filters),
    queryFn: () => getDeletedJobVacancies(filters),
  });
}

export function useJobVacancy(id: number) {
  return useQuery({
    queryKey: recruitmentKeys.vacancyDetail(id),
    queryFn: () => getJobVacancy(id),
    enabled: id > 0,
  });
}

export function useCreateJobVacancy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateJobVacancyDto) => createJobVacancy(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.vacancies(),
      });
    },
  });
}

export function useUpdateJobVacancy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateJobVacancyDto }) =>
      updateJobVacancy(id, dto),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.vacancies(),
      });
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.vacancyDetail(variables.id),
      });
    },
  });
}

export function useDeleteJobVacancy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteJobVacancy(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.vacancies(),
      });
    },
  });
}

export function useRestoreJobVacancy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => restoreJobVacancy(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.vacancies(),
      });
    },
  });
}

export function usePublishJobVacancy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => publishJobVacancy(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.vacancies(),
      });
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.applications(),
      });
    },
  });
}

export function useCloseJobVacancy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => closeJobVacancy(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.vacancies(),
      });
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.applications(),
      });
    },
  });
}
