import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  addPermissionsToGroup,
  removePermissionsFromGroup,
  removeAllPermissionsFromGroup,
} from "../api/permissionGroupApi";
import { permissionGroupKeys } from "../query-keys";

export function useAddPermissionsToGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      groupId,
      permissionKeys,
    }: {
      groupId: number;
      permissionKeys: string[];
    }) => addPermissionsToGroup(groupId, { permissionKeys }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: permissionGroupKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: permissionGroupKeys.detail(variables.groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: permissionGroupKeys.availablePermissions(variables.groupId),
      });
    },
  });
}

export function useRemovePermissionsFromGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      groupId,
      permissionKeys,
    }: {
      groupId: number;
      permissionKeys: string[];
    }) => removePermissionsFromGroup(groupId, { permissionKeys }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: permissionGroupKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: permissionGroupKeys.detail(variables.groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: permissionGroupKeys.availablePermissions(variables.groupId),
      });
    },
  });
}

export function useRemoveAllPermissionsFromGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (groupId: number) =>
      removeAllPermissionsFromGroup(groupId),
    onSuccess: (_data, groupId) => {
      void queryClient.invalidateQueries({
        queryKey: permissionGroupKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: permissionGroupKeys.detail(groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: permissionGroupKeys.availablePermissions(groupId),
      });
    },
  });
}
