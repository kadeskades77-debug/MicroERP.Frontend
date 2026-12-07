import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getLeaveBalancesByEmployeeAndYear,
  createEmployeeLeaveBalance,
  updateEmployeeLeaveBalance,
  deleteEmployeeLeaveBalance,
} from "../api/leaveApi";
import { leaveKeys } from "../query-keys";
import type {
  CreateLeaveBalanceDto,
  UpdateLeaveBalanceDto,
} from "../types/leave.types";

export function useEmployeeLeaveBalances(employeeId: number, year: number) {
  return useQuery({
    queryKey: leaveKeys.employeeBalances(employeeId, year),
    queryFn: () => getLeaveBalancesByEmployeeAndYear(employeeId, year),
    enabled: employeeId > 0 && year > 0,
  });
}

export function useCreateEmployeeLeaveBalance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      employeeId,
      dto,
    }: {
      employeeId: number;
      dto: CreateLeaveBalanceDto;
    }) => createEmployeeLeaveBalance(employeeId, dto),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.employeeBalances(variables.employeeId),
      });
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.balanceSummary({
          employeeId: variables.employeeId,
        }),
      });
    },
  });
}

export function useUpdateEmployeeLeaveBalance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      employeeId,
      balanceId,
      dto,
    }: {
      employeeId: number;
      balanceId: number;
      dto: UpdateLeaveBalanceDto;
    }) => updateEmployeeLeaveBalance(employeeId, balanceId, dto),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.employeeBalances(variables.employeeId),
      });
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.balanceSummary({
          employeeId: variables.employeeId,
        }),
      });
    },
  });
}

export function useDeleteEmployeeLeaveBalance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      employeeId,
      balanceId,
    }: {
      employeeId: number;
      balanceId: number;
    }) => deleteEmployeeLeaveBalance(employeeId, balanceId),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.employeeBalances(variables.employeeId),
      });
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.balanceSummary({
          employeeId: variables.employeeId,
        }),
      });
    },
  });
}
