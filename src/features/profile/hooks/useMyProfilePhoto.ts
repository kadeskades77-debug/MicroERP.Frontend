import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import {
  permissions,
  useHasPermission,
} from "../../../app/authorization";
import { getMyProfilePhoto } from "../api/profileApi";
import { myProfileKeys } from "../query-keys";

function isClientError(error: unknown): boolean {
  if (!isAxiosError(error)) return false;
  const status = error.response?.status;
  return status !== undefined && status >= 400 && status < 500;
}

export function useMyProfilePhoto() {
  const canView = useHasPermission(
    permissions.profile.viewProfile,
  );

  return useQuery({
    queryKey: myProfileKeys.photo(),
    queryFn: async (): Promise<Blob | null> => {
      try {
        return await getMyProfilePhoto();
      } catch (error) {
        // 404 means there is no profile photo yet.
        if (
          isAxiosError(error) &&
          error.response?.status === 404
        ) {
          return null;
        }
        throw error;
      }
    },
    enabled: canView,
    retry: (failureCount, error) => {
      if (isClientError(error)) return false;
      return failureCount < 1;
    },
  });
}
