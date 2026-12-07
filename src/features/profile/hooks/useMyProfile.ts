import { useQuery } from "@tanstack/react-query";

import {
  permissions,
  useHasPermission,
} from "../../../app/authorization";
import { getMyProfile } from "../api/profileApi";
import { myProfileKeys } from "../query-keys";

export function useMyProfile() {
  const canView = useHasPermission(
    permissions.profile.viewProfile,
  );

  return useQuery({
    queryKey: myProfileKeys.detail(),
    queryFn: getMyProfile,
    enabled: canView,
  });
}
