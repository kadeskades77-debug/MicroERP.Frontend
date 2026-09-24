import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createJobApplication,
  getJobApplication,
  getJobApplications,
  holdApplicationScreening,
  passApplicationScreening,
  rejectJobApplication,
  returnApplicationScreening,
  startApplicationScreening,
  withdrawJobApplication,
} from "../api/jobApplicationApi";
import { recruitmentKeys } from "../query-keys";
import type {
  CreateJobApplicationDto,
  JobApplicationFilterDto,
  RejectJobApplicationDto,
  ScreeningDto,
} from "../types/application.types";

export function useJobApplications(filters: JobApplicationFilterDto) {
  return useQuery({
    queryKey: recruitmentKeys.applicationList(filters),
    queryFn: () => getJobApplications(filters),
  });
}

export function useJobApplication(id: number) {
  return useQuery({
    queryKey: recruitmentKeys.applicationDetail(id),
    queryFn: () => getJobApplication(id),
    enabled: id > 0,
  });
}

export function useCreateJobApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateJobApplicationDto) =>
      createJobApplication(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.applications(),
      });
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.vacancies(),
      });
    },
  });
}

function useInvalidateApplication() {
  const queryClient = useQueryClient();

  return (id: number) => {
    void queryClient.invalidateQueries({
      queryKey: recruitmentKeys.applications(),
    });
    void queryClient.invalidateQueries({
      queryKey: recruitmentKeys.applicationDetail(id),
    });
    void queryClient.invalidateQueries({
      queryKey: recruitmentKeys.interviews(),
    });
    void queryClient.invalidateQueries({
      queryKey: recruitmentKeys.offers(),
    });
  };
}

export function useStartApplicationScreening() {
  const invalidate = useInvalidateApplication();

  return useMutation({
    mutationFn: (id: number) => startApplicationScreening(id),
    onSuccess: (_result, id) => invalidate(id),
  });
}

export function usePassApplicationScreening() {
  const invalidate = useInvalidateApplication();

  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: ScreeningDto }) =>
      passApplicationScreening(id, dto),
    onSuccess: (_result, variables) => invalidate(variables.id),
  });
}

export function useHoldApplicationScreening() {
  const invalidate = useInvalidateApplication();

  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: ScreeningDto }) =>
      holdApplicationScreening(id, dto),
    onSuccess: (_result, variables) => invalidate(variables.id),
  });
}

export function useReturnApplicationScreening() {
  const invalidate = useInvalidateApplication();

  return useMutation({
    mutationFn: (id: number) => returnApplicationScreening(id),
    onSuccess: (_result, id) => invalidate(id),
  });
}

export function useRejectJobApplication() {
  const invalidate = useInvalidateApplication();

  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: number;
      dto: RejectJobApplicationDto;
    }) => rejectJobApplication(id, dto),
    onSuccess: (_result, variables) => invalidate(variables.id),
  });
}

export function useWithdrawJobApplication() {
  const invalidate = useInvalidateApplication();

  return useMutation({
    mutationFn: (id: number) => withdrawJobApplication(id),
    onSuccess: (_result, id) => invalidate(id),
  });
}
