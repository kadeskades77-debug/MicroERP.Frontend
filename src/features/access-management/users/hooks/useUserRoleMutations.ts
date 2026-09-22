import { useMutation, useQueryClient } from "@tanstack/react-query";

import { assignUserRoles, removeUserRoles, replaceUserRoles } from "../api/userApi";
import { userKeys } from "../query-keys";

export function useAssignUserRoles() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, roleIds }: { userId: string; roleIds: string[] }) =>
      assignUserRoles(userId, { roleIds }),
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
    mutationFn: ({ userId, roleIds }: { userId: string; roleIds: string[] }) =>
      removeUserRoles(userId, { roleIds }),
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

export function useReplaceUserRoles() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, roleIds }: { userId: string; roleIds: string[] }) =>
      replaceUserRoles({ userId, roleIds }),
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
