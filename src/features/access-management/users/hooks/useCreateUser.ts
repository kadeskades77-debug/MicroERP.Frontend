import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createUser } from "../api/userApi";
import { userKeys } from "../query-keys";

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: userKeys.lists(),
      });
    },
  });
}
