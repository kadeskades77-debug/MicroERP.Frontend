import { useState } from "react";

import {
  Box,
  Button,
  Skeleton,
  Typography,
} from "@mui/material";

import { formatDate, formatTime, useTranslation } from "../../../app/i18n";
import { AccessDenied, EmptyState, PageError, SectionCard } from "../../../components";
import { useEmployeeActivity } from "../hooks/useEmployeeActivity";
import { getEventDisplay } from "../utils/getEventDisplay";
import type { AuditLogDto } from "../types/audit.types";

const PAGE_SIZE = 20;

function groupByDate(items: AuditLogDto[]): Map<string, AuditLogDto[]> {
  const groups = new Map<string, AuditLogDto[]>();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  for (const item of items) {
    const date = new Date(item.createdOn);
    const itemDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    let key: string;
    if (itemDate.getTime() === today.getTime()) {
      key = "today";
    } else if (itemDate.getTime() === yesterday.getTime()) {
      key = "yesterday";
    } else {
      key = itemDate.toISOString();
    }

    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }

  return groups;
}

function formatDateLabel(key: string, t: (key: string) => string): string {
  if (key === "today") return t("activity.today");
  if (key === "yesterday") return t("activity.yesterday");
  const date = new Date(key);
  return formatDate(date, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function TimelineSkeleton() {
  const { t } = useTranslation();

  return (
    <Box role="status" aria-label={t("common.loading")} sx={{ py: 1 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Box
          key={i}
          sx={{
            display: "flex",
            gap: 2,
            mb: 3,
            alignItems: "flex-start",
          }}
        >
          <Skeleton
            variant="circular"
            width={36}
            height={36}
            sx={{ flexShrink: 0, bgcolor: "action.hover" }}
          />
          <Box sx={{ flex: 1 }}>
            <Skeleton
              variant="text"
              width="40%"
              height={20}
              sx={{ bgcolor: "action.hover" }}
            />
            <Skeleton
              variant="text"
              width="70%"
              height={16}
              sx={{ bgcolor: "action.hover", mt: 0.5 }}
            />
            <Skeleton
              variant="text"
              width="25%"
              height={14}
              sx={{ bgcolor: "action.hover", mt: 0.25 }}
            />
          </Box>
        </Box>
      ))}
    </Box>
  );
}

interface Props {
  employeeId: number;
  canViewAudit: boolean;
}

export function ActivityTimeline({ employeeId, canViewAudit }: Props) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useEmployeeActivity(
    employeeId,
    page,
    PAGE_SIZE,
  );

  if (!canViewAudit) {
    return (
      <SectionCard title={t("activity.title")}>
        <AccessDenied />
      </SectionCard>
    );
  }

  return (
    <SectionCard title={t("activity.title")}>
      {isLoading && <TimelineSkeleton />}

      {isError && (
        <Box sx={{ py: 2 }}>
          <PageError message={error?.message ?? t("activity.loadError")} />
        </Box>
      )}

      {!isLoading && !isError && data?.data && (
        <>
          {data.data.items.length === 0 ? (
            <EmptyState
              title={t("activity.noActivity")}
              description={t("activity.noActivityDescription")}
            />
          ) : (
            <ActivityContent items={data.data.items} t={t} />
          )}

          {data.data.totalPages > 1 && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 1,
                mt: 3,
                pt: 2,
                borderTop: 1,
                borderColor: "divider",
              }}
            >
              <Button
                size="small"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                sx={{ minWidth: 0, px: 1.5 }}
              >
                {t("activity.previous")}
              </Button>
              <Typography variant="body2" sx={{ color: "text.secondary", px: 1 }}>
                {page} / {data.data.totalPages}
              </Typography>
              <Button
                size="small"
                disabled={page >= data.data.totalPages}
                onClick={() => setPage(page + 1)}
                sx={{ minWidth: 0, px: 1.5 }}
              >
                {t("activity.next")}
              </Button>
            </Box>
          )}
        </>
      )}
    </SectionCard>
  );
}

function ActivityContent({
  items,
  t,
}: {
  items: AuditLogDto[];
  t: (key: string) => string;
}) {
  const groups = groupByDate(items);

  return (
    <Box>
      {Array.from(groups.entries()).map(([dateKey, events]) => (
        <Box key={dateKey} sx={{ mb: 3 }}>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 600,
              color: "text.secondary",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              fontSize: "0.6875rem",
              display: "block",
              mb: 1.5,
            }}
          >
            {formatDateLabel(dateKey, t)}
          </Typography>

          <Box
            sx={{
              position: "relative",
              "&::before": {
                content: '""',
                position: "absolute",
                top: 0,
                bottom: 0,
                insetInlineStart: 17,
                width: 2,
                bgcolor: "divider",
              },
            }}
          >
            {events.map((event) => {
              const display = getEventDisplay(
                event.action,
                event.entityName,
                t,
              );

              return (
                <Box
                  key={event.id}
                  sx={{
                    display: "flex",
                    gap: 2,
                    mb: 2.5,
                    alignItems: "flex-start",
                    position: "relative",
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      bgcolor: "background.paper",
                      border: 2,
                      borderColor: display.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: display.color,
                      flexShrink: 0,
                      zIndex: 1,
                    }}
                  >
                    {display.icon}
                  </Box>

                  <Box sx={{ flex: 1, minWidth: 0, pt: 0.25 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 600,
                        color: "text.primary",
                        lineHeight: 1.3,
                      }}
                    >
                      {display.title}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        color: "text.secondary",
                        display: "block",
                        mt: 0.25,
                      }}
                    >
                      {t("activity.by")} {event.userName ?? t("activity.system")}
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
                      {formatTime(event.createdOn, { hour: "2-digit", minute: "2-digit" })}
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>
      ))}
    </Box>
  );
}
