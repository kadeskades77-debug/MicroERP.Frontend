import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../api/notificationsApi";
import { dashboardKeys } from "../query-keys";

interface UseNotificationsOptions {
  enabled?: boolean;
}

export function useNotifications(
  options?: UseNotificationsOptions,
) {
  return useQuery({
    queryKey: dashboardKeys.notifications.list(),
    queryFn: () => getNotifications(),
    enabled: options?.enabled ?? true,
    refetchOnWindowFocus: true,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => markNotificationRead(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: dashboardKeys.notifications.all(),
      });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => markAllNotificationsRead(),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: dashboardKeys.notifications.all(),
      });
    },
  });
}
