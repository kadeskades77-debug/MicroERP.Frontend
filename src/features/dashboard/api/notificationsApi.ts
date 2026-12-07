import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult, PagedResult } from "../../../services/api/types";
import type {
  NotificationFilterDto,
  NotificationListDto,
} from "../types/notifications.types";

export async function getNotificationsUnreadCount(): Promise<
  ApiResult<number>
> {
  const response = await apiClient.get<ApiResult<number>>(
    "/Notifications/unread-count",
  );
  return response.data;
}

export async function getNotifications(
  filter?: NotificationFilterDto,
): Promise<ApiResult<PagedResult<NotificationListDto>>> {
  const response = await apiClient.get<
    ApiResult<PagedResult<NotificationListDto>>
  >("/Notifications", { params: filter });
  return response.data;
}

export async function markNotificationRead(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/Notifications/${id}/read`,
  );
  return response.data;
}

export async function markAllNotificationsRead(): Promise<
  ApiResult<null>
> {
  const response = await apiClient.patch<ApiResult<null>>(
    "/Notifications/read-all",
  );
  return response.data;
}
