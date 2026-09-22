import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateUser } from "../api/userApi";
import { userKeys } from "../query-keys";

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: { fullName: string; email: string } }) =>
      updateUser(userId, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: userKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.detail(variables.userId),
      });
    },
  });
}
