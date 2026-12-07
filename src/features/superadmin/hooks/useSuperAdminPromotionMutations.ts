import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  grantPromoter,
  grantPromotionManager,
  promoteToSuperAdmin,
  revokePromoter,
  revokePromotionManager,
} from "../api/promotionApi";
import { superAdminPromotionKeys } from "../query-keys";

export function usePromoteToSuperAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => promoteToSuperAdmin(userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: superAdminPromotionKeys.users(),
      });
    },
  });
}

export function useGrantPromoter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => grantPromoter(userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: superAdminPromotionKeys.users(),
      });
    },
  });
}

export function useRevokePromoter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => revokePromoter(userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: superAdminPromotionKeys.users(),
      });
    },
  });
}

export function useGrantPromotionManager() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => grantPromotionManager(userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: superAdminPromotionKeys.users(),
      });
    },
  });
}

export function useRevokePromotionManager() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => revokePromotionManager(userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: superAdminPromotionKeys.users(),
      });
    },
  });
}
