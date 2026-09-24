import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  cancelInterview,
  completeInterview,
  createInterview,
  getInterview,
  getInterviews,
  noShowInterview,
  rescheduleInterview,
} from "../api/interviewApi";
import { recruitmentKeys } from "../query-keys";
import type {
  CancelInterviewDto,
  CreateInterviewDto,
  InterviewFilterDto,
  NoShowInterviewDto,
  RescheduleInterviewDto,
} from "../types/interview.types";

export function useInterviews(filters: InterviewFilterDto) {
  return useQuery({
    queryKey: recruitmentKeys.interviewList(filters),
    queryFn: () => getInterviews(filters),
  });
}

export function useInterview(id: number) {
  return useQuery({
    queryKey: recruitmentKeys.interviewDetail(id),
    queryFn: () => getInterview(id),
    enabled: id > 0,
  });
}

export function useCreateInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateInterviewDto) => createInterview(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.interviews(),
      });
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.applications(),
      });
    },
  });
}

export function useRescheduleInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: number;
      dto: RescheduleInterviewDto;
    }) => rescheduleInterview(id, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.interviews(),
      });
    },
  });
}

export function useCancelInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: CancelInterviewDto }) =>
      cancelInterview(id, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.interviews(),
      });
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.applications(),
      });
    },
  });
}

export function useCompleteInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => completeInterview(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.interviews(),
      });
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.evaluations(),
      });
    },
  });
}

export function useNoShowInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: number;
      dto?: NoShowInterviewDto;
    }) => noShowInterview(id, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.interviews(),
      });
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.applications(),
      });
    },
  });
}
