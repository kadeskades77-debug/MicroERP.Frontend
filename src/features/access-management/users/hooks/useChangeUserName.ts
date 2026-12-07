import { useMutation, useQueryClient } from "@tanstack/react-query";

import { changeUserName } from "../api/userApi";
import { userKeys } from "../query-keys";
import type { ChangeUserNameDto } from "../types/user.types";

export function useChangeUserName() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      data,
    }: {
      userId: string;
      data: ChangeUserNameDto;
    }) => changeUserName(userId, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: userKeys.detail(variables.userId),
      });
      void queryClient.invalidateQueries({
        queryKey: userKeys.lists(),
      });
    },
  });
}
