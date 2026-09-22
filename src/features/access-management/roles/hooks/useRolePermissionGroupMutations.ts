import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  addRolePermissionGroups,
  removeRolePermissionGroup,
  removeAllRolePermissionGroups,
} from "../api/roleApi";
import { roleKeys } from "../query-keys";

export function useAddRolePermissionGroups() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addRolePermissionGroups,
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: roleKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: roleKeys.permissionGroups(variables.roleId),
      });
      void queryClient.invalidateQueries({
        queryKey: roleKeys.detail(variables.roleId),
      });
    },
  });
}

export function useRemoveRolePermissionGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removeRolePermissionGroup,
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: roleKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: roleKeys.permissionGroups(variables.roleId),
      });
      void queryClient.invalidateQueries({
        queryKey: roleKeys.detail(variables.roleId),
      });
    },
  });
}

export function useRemoveAllRolePermissionGroups() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removeAllRolePermissionGroups,
    onSuccess: (_data, roleId) => {
      void queryClient.invalidateQueries({
        queryKey: roleKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: roleKeys.permissionGroups(roleId),
      });
      void queryClient.invalidateQueries({
        queryKey: roleKeys.detail(roleId),
      });
    },
  });
}
