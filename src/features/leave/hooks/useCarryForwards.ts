import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  approveCarryForward,
  bulkApproveCarryForwards,
  getCarryForwards,
  rejectCarryForward,
} from "../api/leaveCarryForwardApi";
import { leaveKeys } from "../query-keys";
import type {
  BulkApproveCarryForwardDto,
  CarryForwardListFilterDto,
} from "../types/leaveCarryForward.types";

/**
 * Carry-forward approvals change the source balance and (once credited) the
 * target balance, so every mutation refreshes the carry-forward keys plus the
 * same balance key set invalidated by the Q16 pattern in `useApproveLeave`.
 */
function invalidateCarryForwardQueries(queryClient: QueryClient) {
  void queryClient.invalidateQueries({
    queryKey: ["leave", "carryForwards"],
  });
  void queryClient.invalidateQueries({
    queryKey: ["leave", "carryForward"],
  });
  void queryClient.invalidateQueries({
    queryKey: ["leave", "myBalance"],
  });
  void queryClient.invalidateQueries({
    queryKey: ["leave", "employeeBalances"],
  });
  void queryClient.invalidateQueries({
    queryKey: ["leave", "employeeBalance"],
  });
  void queryClient.invalidateQueries({
    queryKey: ["leave", "balanceSummary"],
  });
  void queryClient.invalidateQueries({
    queryKey: ["leave", "balanceReports"],
  });
}

export function useCarryForwards(
  filter: CarryForwardListFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: leaveKeys.carryForwards(filter),
    queryFn: () => getCarryForwards(filter),
    enabled: options?.enabled ?? true,
  });
}

export function useApproveCarryForward() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      approvedDays,
    }: {
      id: number;
      approvedDays?: number | null;
    }) => approveCarryForward(id, { approvedDays }),
    onSuccess: (_result, variables) => {
      invalidateCarryForwardQueries(queryClient);
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.carryForward(variables.id),
      });
    },
  });
}

export function useBulkApproveCarryForwards() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: BulkApproveCarryForwardDto) =>
      bulkApproveCarryForwards(dto),
    onSuccess: () => {
      invalidateCarryForwardQueries(queryClient);
    },
  });
}

export function useRejectCarryForward() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, rejectionReason }: { id: number; rejectionReason: string }) =>
      rejectCarryForward(id, { rejectionReason }),
    onSuccess: (_result, variables) => {
      invalidateCarryForwardQueries(queryClient);
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.carryForward(variables.id),
      });
    },
  });
}
