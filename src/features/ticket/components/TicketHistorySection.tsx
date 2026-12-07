import History from "@mui/icons-material/History";
import { Box, Skeleton, Typography } from "@mui/material";

import { formatDateTime, useTranslation } from "../../../app/i18n";
import { EmptyState, PageError } from "../../../components";
import { useTicketHistory } from "../hooks/useTicketHistory";
import type { TicketHistoryDto } from "../types/ticket.types";

const ACTION_LABEL_KEYS: Record<string, string> = {
  Created: "ticket.history.actionCreated",
  StatusChanged: "ticket.history.actionStatusChanged",
  PriorityChanged: "ticket.history.actionPriorityChanged",
  CategoryChanged: "ticket.history.actionCategoryChanged",
  Assigned: "ticket.history.actionAssigned",
  Unassigned: "ticket.history.actionUnassigned",
  CommentAdded: "ticket.history.actionCommentAdded",
  AttachmentAdded: "ticket.history.actionAttachmentAdded",
  Resolved: "ticket.history.actionResolved",
  Closed: "ticket.history.actionClosed",
  Reopened: "ticket.history.actionReopened",
};

function HistorySkeleton() {
  return (
    <Box sx={{ py: 1 }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <Box
          key={i}
          sx={{
            display: "flex",
            gap: 2,
            mb: 2.5,
            alignItems: "flex-start",
          }}
        >
          <Skeleton
            variant="circular"
            width={28}
            height={28}
            sx={{ flexShrink: 0, bgcolor: "action.hover" }}
          />
          <Box sx={{ flex: 1 }}>
            <Skeleton
              variant="text"
              width="45%"
              height={18}
              sx={{ bgcolor: "action.hover" }}
            />
            <Skeleton
              variant="text"
              width="65%"
              height={14}
              sx={{ bgcolor: "action.hover", mt: 0.25 }}
            />
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function formatTimestamp(value: string): string {
  return formatDateTime(value);
}

interface Props {
  ticketId: number;
}

export function TicketHistorySection({ ticketId }: Props) {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useTicketHistory(ticketId);

  if (isLoading) {
    return <HistorySkeleton />;
  }

  if (isError) {
    return (
      <Box sx={{ py: 2 }}>
        <PageError message={t("ticket.history.loadError")} />
      </Box>
    );
  }

  const items = data?.data ?? [];

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<History fontSize="inherit" />}
        title={t("ticket.history.noHistory")}
        description={t("ticket.history.noHistoryDescription")}
      />
    );
  }

  return (
    <Box
      component="ol"
      aria-label={t("ticket.history.title")}
      sx={{
        listStyle: "none",
        m: 0,
        p: 0,
        position: "relative",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 8,
          bottom: 8,
          insetInlineStart: 13,
          width: 2,
          bgcolor: "divider",
        },
      }}
    >
      {items.map((item) => (
        <HistoryEntry key={item.id} item={item} />
      ))}
    </Box>
  );
}

function HistoryEntry({ item }: { item: TicketHistoryDto }) {
  const { t } = useTranslation();

  const actionKey = ACTION_LABEL_KEYS[item.action];
  const actionLabel = actionKey
    ? t(actionKey)
    : t("ticket.history.actionUnknown");

  const hasChange = item.oldValue != null || item.newValue != null;

  return (
    <Box
      sx={{
        display: "flex",
        gap: 2,
        mb: 2.5,
        alignItems: "flex-start",
        position: "relative",
      }}
    >
      <Box
        aria-hidden
        sx={{
          width: 28,
          height: 28,
          borderRadius: "50%",
          bgcolor: "background.paper",
          border: 2,
          borderColor: "divider",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "text.secondary",
          flexShrink: 0,
          zIndex: 1,
        }}
      >
        <History sx={{ fontSize: "0.9rem" }} />
      </Box>

      <Box sx={{ flex: 1, minWidth: 0, pt: 0.125 }}>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            color: "text.primary",
            lineHeight: 1.3,
          }}
        >
          {actionLabel}
        </Typography>

        <Typography
          variant="caption"
          sx={{
            color: "text.secondary",
            display: "block",
            mt: 0.25,
          }}
        >
          {t("ticket.history.performedBy")}{" "}
          {item.performedBy ?? t("ticket.history.unknownActor")}
        </Typography>

        <Typography
          variant="caption"
          sx={{
            color: "text.secondary",
            fontVariantNumeric: "tabular-nums",
            display: "block",
            mt: 0.25,
          }}
        >
          {formatTimestamp(item.createdOn)}
        </Typography>

        {item.oldValue != null && (
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              display: "block",
              mt: 0.5,
              wordBreak: "break-word",
              whiteSpace: "pre-wrap",
            }}
          >
            {t("ticket.history.oldValue")}: {item.oldValue}
          </Typography>
        )}

        {item.newValue != null && (
          <Typography
            variant="caption"
            sx={{
              color: hasChange ? "text.secondary" : "text.primary",
              display: "block",
              mt: item.oldValue != null ? 0.25 : 0.5,
              wordBreak: "break-word",
              whiteSpace: "pre-wrap",
            }}
          >
            {hasChange && `${t("ticket.history.newValue")}: `}
            {item.newValue}
          </Typography>
        )}

        {item.notes != null && item.notes !== "" && (
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              display: "block",
              mt: 0.5,
              fontStyle: "italic",
              wordBreak: "break-word",
              whiteSpace: "pre-wrap",
            }}
          >
            {t("ticket.history.notes")}: {item.notes}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
