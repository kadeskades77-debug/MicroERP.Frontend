import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteMyProfilePhoto } from "../api/profileApi";
import { myProfileKeys } from "../query-keys";

export function useDeleteMyProfilePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteMyProfilePhoto(),
    onSuccess: (result) => {
      if (!result.success) return;
      void queryClient.invalidateQueries({
        queryKey: myProfileKeys.photo(),
      });
    },
  });
}
