export const dashboardKeys = {
  all: ["dashboard"] as const,
  notifications: {
    all: () => [...dashboardKeys.all, "notifications"] as const,
    unreadCount: () =>
      [...dashboardKeys.notifications.all(), "unreadCount"] as const,
    list: () =>
      [...dashboardKeys.notifications.all(), "list"] as const,
  },
} as const;
