import { useMutation, useQueryClient } from "@tanstack/react-query";

import { lockUser, unlockUser } from "../api/userApi";
import { userKeys } from "../query-keys";

export function useLockUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => lockUser(userId),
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

export function useUnlockUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => unlockUser(userId),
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
