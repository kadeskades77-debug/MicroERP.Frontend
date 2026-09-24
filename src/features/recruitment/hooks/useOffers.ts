import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  acceptJobOffer,
  createJobOffer,
  deleteJobOffer,
  getJobOffer,
  getJobOffers,
  rejectJobOffer,
  sendJobOffer,
  updateJobOffer,
  withdrawJobOffer,
} from "../api/jobOfferApi";
import { recruitmentKeys } from "../query-keys";
import type {
  CreateJobOfferDto,
  JobOfferFilterDto,
  OfferDecisionDto,
  RejectOfferDto,
  UpdateJobOfferDto,
} from "../types/offer.types";

export function useJobOffers(filters: JobOfferFilterDto) {
  return useQuery({
    queryKey: recruitmentKeys.offerList(filters),
    queryFn: () => getJobOffers(filters),
  });
}

export function useJobOffer(id: number) {
  return useQuery({
    queryKey: recruitmentKeys.offerDetail(id),
    queryFn: () => getJobOffer(id),
    enabled: id > 0,
  });
}

function useInvalidateOffers() {
  const queryClient = useQueryClient();

  return (id?: number) => {
    void queryClient.invalidateQueries({
      queryKey: recruitmentKeys.offers(),
    });
    void queryClient.invalidateQueries({
      queryKey: recruitmentKeys.applications(),
    });
    if (id != null) {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.offerDetail(id),
      });
    }
  };
}

export function useCreateJobOffer() {
  const invalidate = useInvalidateOffers();

  return useMutation({
    mutationFn: (dto: CreateJobOfferDto) => createJobOffer(dto),
    onSuccess: () => invalidate(),
  });
}

export function useUpdateJobOffer() {
  const invalidate = useInvalidateOffers();

  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateJobOfferDto }) =>
      updateJobOffer(id, dto),
    onSuccess: (_result, variables) => invalidate(variables.id),
  });
}

export function useDeleteJobOffer() {
  const invalidate = useInvalidateOffers();

  return useMutation({
    mutationFn: (id: number) => deleteJobOffer(id),
    onSuccess: () => invalidate(),
  });
}

export function useSendJobOffer() {
  const invalidate = useInvalidateOffers();

  return useMutation({
    mutationFn: (id: number) => sendJobOffer(id),
    onSuccess: (_result, id) => invalidate(id),
  });
}

export function useAcceptJobOffer() {
  const invalidate = useInvalidateOffers();

  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: number;
      dto: OfferDecisionDto;
    }) => acceptJobOffer(id, dto),
    onSuccess: (_result, variables) => invalidate(variables.id),
  });
}

export function useRejectJobOffer() {
  const invalidate = useInvalidateOffers();

  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: RejectOfferDto }) =>
      rejectJobOffer(id, dto),
    onSuccess: (_result, variables) => invalidate(variables.id),
  });
}

export function useWithdrawJobOffer() {
  const invalidate = useInvalidateOffers();

  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: number;
      dto: OfferDecisionDto;
    }) => withdrawJobOffer(id, dto),
    onSuccess: (_result, variables) => invalidate(variables.id),
  });
}
