import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  addUserPermissionGroups,
  removeUserPermissionGroup,
  removeAllUserPermissionGroups,
  replaceUserPermissionGroups,
} from "../api/userApi";
import { userKeys } from "../query-keys";

export function useAddUserPermissionGroups() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, keys }: { userId: string; keys: string[] }) =>
      addUserPermissionGroups(userId, keys),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: userKeys.permissionGroups(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.detail(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.effectivePermissions(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.effectivePermissionGroups(variables.userId),
      });
    },
  });
}

export function useRemoveUserPermissionGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, key }: { userId: string; key: string }) =>
      removeUserPermissionGroup(userId, key),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: userKeys.permissionGroups(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.detail(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.effectivePermissions(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.effectivePermissionGroups(variables.userId),
      });
    },
  });
}

export function useRemoveAllUserPermissionGroups() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => removeAllUserPermissionGroups(userId),
    onSuccess: (_data, userId) => {
      void queryClient.invalidateQueries({
        queryKey: userKeys.permissionGroups(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.detail(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.effectivePermissions(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.effectivePermissionGroups(userId),
      });
    },
  });
}

export function useReplaceUserPermissionGroups() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, keys }: { userId: string; keys: string[] }) =>
      replaceUserPermissionGroups(userId, keys),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: userKeys.permissionGroups(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.detail(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.effectivePermissions(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.effectivePermissionGroups(variables.userId),
      });
    },
  });
}
