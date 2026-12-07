import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getLeavePolicies,
  getLeavePolicyById,
  createLeavePolicy,
  updateLeavePolicy,
  deleteLeavePolicy,
  previewLeavePolicyRecalculation,
  applyLeavePolicyRecalculation,
  isValidPolicyId,
} from "../api/leavePolicyApi";
import { leaveKeys } from "../query-keys";
import type {
  CreateLeavePolicyDto,
  UpdateLeavePolicyDto,
  RecalculationApplyDto,
} from "../types/leavePolicy.types";

export function useLeavePolicies(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: leaveKeys.policies.all(),
    queryFn: () => getLeavePolicies(),
    enabled: options?.enabled ?? true,
  });
}

export function useLeavePolicy(
  id: number,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: leaveKeys.policies.detail(id),
    queryFn: () => getLeavePolicyById(id),
    enabled: isValidPolicyId(id) && (options?.enabled ?? true),
  });
}

export function useCreateLeavePolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CreateLeavePolicyDto) =>
      createLeavePolicy(request),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.policies.all(),
      });
    },
  });
}

export function useUpdateLeavePolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: number;
      request: UpdateLeavePolicyDto;
    }) => updateLeavePolicy(id, request),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.policies.all(),
      });
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.policies.detail(variables.id),
      });
    },
  });
}

export function useDeleteLeavePolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteLeavePolicy(id),
    onSuccess: (_result, id) => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.policies.all(),
      });
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.policies.detail(id),
      });
    },
  });
}

export function usePreviewLeavePolicyRecalculation() {
  return useMutation({
    mutationFn: (id: number) => previewLeavePolicyRecalculation(id),
  });
}

export function useApplyLeavePolicyRecalculation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: number;
      request: RecalculationApplyDto;
    }) => applyLeavePolicyRecalculation(id, request),
    onSuccess: (_result, variables) => {
      // OD-18: after an applied recalculation, invalidate every
      // leave cache (policies + balances + summaries) so screens
      // show the new totals. A recalculation itself is never
      // triggered by cache invalidation - only by explicit Apply.
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.all,
      });
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.policies.detail(variables.id),
      });
    },
  });
}
