import { useQuery } from "@tanstack/react-query";

import { getSuperAdminPromotionUsers } from "../api/promotionApi";
import { superAdminPromotionKeys } from "../query-keys";

export function useSuperAdminUsers() {
  return useQuery({
    queryKey: superAdminPromotionKeys.users(),
    queryFn: () => getSuperAdminPromotionUsers(),
  });
}
