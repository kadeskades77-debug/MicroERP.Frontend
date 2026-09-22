import { useMutation, useQueryClient } from "@tanstack/react-query";

import { activateUser, deactivateUser } from "../api/userApi";
import { userKeys } from "../query-keys";

export function useActivateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => activateUser(userId),
    onSuccess: (_data, userId) => {
      void queryClient.invalidateQueries({
        queryKey: userKeys.detail(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.lists(),
      });
    },
  });
}

export function useDeactivateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => deactivateUser(userId),
    onSuccess: (_data, userId) => {
      void queryClient.invalidateQueries({
        queryKey: userKeys.detail(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.lists(),
      });
    },
  });
}
