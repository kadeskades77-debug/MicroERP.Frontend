import { useMutation, useQueryClient } from "@tanstack/react-query";

import { setMyProfilePhoto } from "../api/profileApi";
import { myProfileKeys } from "../query-keys";

export function useUploadMyProfilePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => setMyProfilePhoto(file),
    onSuccess: (result) => {
      if (!result.success) return;
      void queryClient.invalidateQueries({
        queryKey: myProfileKeys.photo(),
      });
    },
  });
}
