import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createCandidate,
  deleteCandidate,
  getCandidates,
  getCandidate,
  getDeletedCandidates,
  restoreCandidate,
  updateCandidate,
} from "../api/candidateApi";
import { recruitmentKeys } from "../query-keys";
import type {
  CandidateFilterDto,
  CreateCandidateDto,
  UpdateCandidateDto,
} from "../types/candidate.types";

export function useCandidates(filters: CandidateFilterDto) {
  return useQuery({
    queryKey: recruitmentKeys.candidateList(filters),
    queryFn: () => getCandidates(filters),
  });
}

export function useDeletedCandidates(filters: CandidateFilterDto) {
  return useQuery({
    queryKey: recruitmentKeys.candidateDeleted(filters),
    queryFn: () => getDeletedCandidates(filters),
  });
}

export function useCandidate(id: number) {
  return useQuery({
    queryKey: recruitmentKeys.candidateDetail(id),
    queryFn: () => getCandidate(id),
    enabled: id > 0,
  });
}

export function useCreateCandidate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateCandidateDto) => createCandidate(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.candidates(),
      });
    },
  });
}

export function useUpdateCandidate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateCandidateDto }) =>
      updateCandidate(id, dto),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.candidates(),
      });
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.candidateDetail(variables.id),
      });
    },
  });
}

export function useDeleteCandidate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteCandidate(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.candidates(),
      });
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.applications(),
      });
    },
  });
}

export function useRestoreCandidate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => restoreCandidate(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.candidates(),
      });
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.applications(),
      });
    },
  });
}
