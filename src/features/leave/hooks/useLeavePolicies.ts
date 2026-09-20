import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getLeavePolicies,
  getLeavePolicyById,
  createLeavePolicy,
  updateLeavePolicy,
  deleteLeavePolicy,
} from "../api/leavePolicyApi";
import { leaveKeys } from "../query-keys";
import type {
  CreateLeavePolicyDto,
  UpdateLeavePolicyDto,
} from "../types/leavePolicy.types";

export function useLeavePolicies() {
  return useQuery({
    queryKey: leaveKeys.policies.all(),
    queryFn: () => getLeavePolicies(),
  });
}

export function useLeavePolicy(id: number) {
  return useQuery({
    queryKey: leaveKeys.policies.detail(id),
    queryFn: () => getLeavePolicyById(id),
    enabled: id > 0,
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
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.policies.all(),
      });
    },
  });
}
