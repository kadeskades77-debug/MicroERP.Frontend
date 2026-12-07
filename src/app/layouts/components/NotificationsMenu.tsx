import ErrorOutlined from "@mui/icons-material/ErrorOutlined";
import Notifications from "@mui/icons-material/Notifications";
import NotificationsNone from "@mui/icons-material/NotificationsNone";
import {
  Badge,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  List,
  ListItemButton,
  Popover,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { EmptyState } from "../../../components";
import { useUserPermissions } from "../../authorization";
import { useDashboardNotificationsUnreadCount } from "../../../features/dashboard/hooks/useDashboardNotifications";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "../../../features/dashboard/hooks/useNotifications";
import type { NotificationListDto } from "../../../features/dashboard/types/notifications.types";
import { resolveNotificationLink } from "../../../features/dashboard/utils/notificationLinks";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { formatDateTime, useTranslation } from "../../i18n";
import { useSnackbar } from "../../providers/SnackbarContext";
import { radius, targetSizes, typeScale } from "../../theme/tokens";

const TOUCH_TARGET = targetSizes.touch;

export function NotificationsMenu() {
  const theme = useTheme();
  const isRtl = theme.direction === "rtl";
  const { t } = useTranslation();
  const { showError } = useSnackbar();
  const navigate = useNavigate();
  const userPermissions = useUserPermissions();

  const [anchorEl, setAnchorEl] =
    useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const { data: unreadCountValue } =
    useDashboardNotificationsUnreadCount();
  const unreadCount = unreadCountValue ?? 0;

  const notificationsQuery = useNotifications({
    enabled: open,
  });
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const items = notificationsQuery.data?.data?.items ?? [];

  const handleOpen = (
    event: React.MouseEvent<HTMLElement>,
  ) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMarkAllRead = () => {
    markAllRead.mutate(undefined, {
      onError: (error) => {
        showError(
          getApiErrorMessage(
            error,
            t("notifications.markAllReadError"),
          ),
        );
      },
    });
  };

  const handleItemClick = (
    notification: NotificationListDto,
  ) => {
    if (!notification.isRead && !markRead.isPending) {
      markRead.mutate(notification.id, {
        onError: (error) => {
          showError(
            getApiErrorMessage(
              error,
              t("notifications.markReadError"),
            ),
          );
        },
      });
    }

    const link = resolveNotificationLink(
      notification,
      userPermissions,
    );

    if (link) {
      handleClose();
      navigate(link);
      return;
    }

    if (notification.isRead) {
      handleClose();
    }
  };

  const buttonLabel =
    unreadCount > 0
      ? t("dashboard.notifications.unread", {
          count: String(unreadCount),
        })
      : t("notifications.open");

  const renderBody = () => {
    if (notificationsQuery.isLoading) {
      return (
        <Box
          role="status"
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 1,
            py: 4,
            px: 2,
          }}
        >
          <CircularProgress
            size={24}
            aria-hidden="true"
          />
          <Typography variant="caption" color="text.secondary">
            {t("common.loading")}
          </Typography>
        </Box>
      );
    }

    if (notificationsQuery.isError) {
      return (
        <EmptyState
          icon={<ErrorOutlined />}
          title={getApiErrorMessage(
            notificationsQuery.error,
            t("notifications.loadError"),
          )}
          titleComponent="p"
          action={
            <Button
              variant="outlined"
              size="small"
              onClick={() => {
                void notificationsQuery.refetch();
              }}
            >
              {t("common.retry")}
            </Button>
          }
        />
      );
    }

    if (items.length === 0) {
      return (
        <EmptyState
          icon={<NotificationsNone />}
          title={t("notifications.empty")}
          titleComponent="p"
        />
      );
    }

    return (
      <List disablePadding>
        {items.map((notification) => (
          <ListItemButton
            key={notification.id}
            alignItems="flex-start"
            disabled={markRead.isPending && !notification.isRead}
            onClick={() =>
              handleItemClick(notification)
            }
            sx={{ px: 2, py: 1.25 }}
          >
            <Box
              sx={{
                display: "flex",
                width: "100%",
                minWidth: 0,
                gap: 1,
              }}
            >
              <Box
                component="span"
                aria-hidden="true"
                sx={{
                  width: 8,
                  height: 8,
                  flexShrink: 0,
                  mt: 0.75,
                  borderRadius: `${radius.pill}px`,
                  bgcolor: notification.isRead
                    ? "transparent"
                    : "primary.main",
                }}
              />
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  minWidth: 0,
                  gap: 0.25,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: notification.isRead
                      ? typeScale.bodyLarge.fontWeight
                      : typeScale.cardTitle.fontWeight,
                    color: notification.isRead
                      ? "text.secondary"
                      : "text.primary",
                    overflowWrap: "break-word",
                  }}
                >
                  {notification.title}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                    overflowWrap: "break-word",
                  }}
                >
                  {notification.message}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  {formatDateTime(notification.createdOn)}
                </Typography>
              </Box>
            </Box>
          </ListItemButton>
        ))}
      </List>
    );
  };

  return (
    <>
      <Tooltip title={buttonLabel} arrow>
        <IconButton
          onClick={handleOpen}
          aria-label={buttonLabel}
          aria-haspopup="dialog"
          aria-expanded={open}
          sx={{
            width: TOUCH_TARGET,
            height: TOUCH_TARGET,
            color: "text.secondary",
          }}
        >
          <Badge
            badgeContent={unreadCount}
            color="error"
            max={9}
            invisible={unreadCount <= 0}
          >
            <Notifications />
          </Badge>
        </IconButton>
      </Tooltip>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        aria-labelledby="notifications-popover-title"
        anchorOrigin={{
          vertical: "bottom",
          horizontal: isRtl ? "left" : "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: isRtl ? "left" : "right",
        }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              width: {
                xs: "calc(100vw - 24px)",
                sm: 360,
              },
              maxWidth: "100%",
              maxHeight: "calc(100vh - 96px)",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            },
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            px: 2,
            py: 1.25,
          }}
        >
          <Typography
            variant="subtitle2"
            id="notifications-popover-title"
            sx={{ fontWeight: typeScale.cardTitle.fontWeight }}
          >
            {t("notifications.title")}
          </Typography>
          {unreadCount > 0 && (
            <Button
              size="small"
              onClick={handleMarkAllRead}
              disabled={markAllRead.isPending}
              sx={{ textTransform: "none" }}
            >
              {t("notifications.markAllRead")}
            </Button>
          )}
        </Box>
        <Divider />
        <Box
          sx={{
            overflowY: "auto",
            flexGrow: 1,
            minHeight: 0,
          }}
        >
          {renderBody()}
        </Box>
      </Popover>
    </>
  );
}
