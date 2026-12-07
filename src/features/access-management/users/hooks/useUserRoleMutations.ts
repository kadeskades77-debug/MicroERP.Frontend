import { useMutation, useQueryClient } from "@tanstack/react-query";

import { assignUserRoles, removeUserRoles, replaceUserRoles } from "../api/userApi";
import { userKeys } from "../query-keys";
import type { ApiResult } from "../../../../services/api/types";

// The backend rejects empty role id collections (Assign, Remove and
// Replace all answer "At least one role is required."). Guard here so
// an empty payload is never sent and a failure is never reported as a
// success.
const EMPTY_ROLES_RESULT: ApiResult<null> = {
  success: false,
  message: "At least one role is required.",
  data: null,
};

export function useAssignUserRoles() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      roleIds,
    }: {
      userId: string;
      roleIds: string[];
    }): Promise<ApiResult<null>> =>
      roleIds.length === 0
        ? Promise.resolve(EMPTY_ROLES_RESULT)
        : assignUserRoles(userId, { roleIds }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: userKeys.roles(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.detail(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.effectivePermissions(variables.userId),
      });
    },
  });
}

export function useRemoveUserRoles() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      roleIds,
    }: {
      userId: string;
      roleIds: string[];
    }): Promise<ApiResult<null>> =>
      roleIds.length === 0
        ? Promise.resolve(EMPTY_ROLES_RESULT)
        : removeUserRoles(userId, { roleIds }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: userKeys.roles(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.detail(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.effectivePermissions(variables.userId),
      });
      // Removing a role also changes the user's role-derived effective
      // permission groups, so that view must be refreshed too.
      void queryClient.invalidateQueries({
        queryKey: userKeys.effectivePermissionGroups(variables.userId),
      });
    },
  });
}

export function useReplaceUserRoles() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      roleIds,
    }: {
      userId: string;
      roleIds: string[];
    }): Promise<ApiResult<null>> =>
      roleIds.length === 0
        ? Promise.resolve(EMPTY_ROLES_RESULT)
        : replaceUserRoles({ userId, roleIds }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: userKeys.roles(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.detail(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.effectivePermissions(variables.userId),
      });
    },
  });
}
