import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  createInterviewEvaluation,
  updateInterviewEvaluation,
} from "../api/interviewEvaluationApi";
import { recruitmentKeys } from "../query-keys";
import type {
  CreateInterviewEvaluationDto,
  UpdateInterviewEvaluationDto,
} from "../types/interview.types";

export function useCreateEvaluation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateInterviewEvaluationDto) =>
      createInterviewEvaluation(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.evaluations(),
      });
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.interviews(),
      });
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.applications(),
      });
    },
  });
}

export function useUpdateEvaluation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: number;
      dto: UpdateInterviewEvaluationDto;
    }) => updateInterviewEvaluation(id, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.evaluations(),
      });
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.interviews(),
      });
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.applications(),
      });
    },
  });
}
