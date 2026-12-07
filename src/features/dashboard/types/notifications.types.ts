export type NotificationType =
  | "Info"
  | "Success"
  | "Warning"
  | "Error";

export type NotificationPriority =
  | "Low"
  | "Normal"
  | "High"
  | "Critical";

export interface NotificationListDto {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
  module: string | null;
  entityType: string | null;
  entityId: number | null;
  isRead: boolean;
  createdOn: string;
}

export interface NotificationFilterDto {
  search?: string;
  isRead?: boolean;
  pageNumber?: number;
  pageSize?: number;
}
