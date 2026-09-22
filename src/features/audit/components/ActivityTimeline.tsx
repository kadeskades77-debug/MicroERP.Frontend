import { useState } from "react";

import Add from "@mui/icons-material/Add";
import CheckCircle from "@mui/icons-material/CheckCircle";
import Close from "@mui/icons-material/Close";
import Cancel from "@mui/icons-material/Cancel";
import Delete from "@mui/icons-material/Delete";
import Description from "@mui/icons-material/Description";
import Edit from "@mui/icons-material/Edit";
import EventAvailable from "@mui/icons-material/EventAvailable";
import Lock from "@mui/icons-material/Lock";
import Payments from "@mui/icons-material/Payments";
import Person from "@mui/icons-material/Person";
import Undo from "@mui/icons-material/Undo";
import {
  Box,
  Button,
  Skeleton,
  Typography,
} from "@mui/material";

import { useTranslation } from "../../../app/i18n";
import { EmptyState, PageError, SectionCard } from "../../../components";
import { useEmployeeActivity } from "../hooks/useEmployeeActivity";
import type { AuditLogDto } from "../types/audit.types";

const PAGE_SIZE = 20;

interface EventDisplay {
  icon: React.ReactNode;
  color: string;
  title: string;
}

function getEventDisplay(
  action: string,
  entityName: string,
  t: (key: string) => string,
): EventDisplay {
  const a = action.toLowerCase();
  const e = entityName.toLowerCase();

  if (a === "create" && e === "employee") {
    return { icon: <Person fontSize="small" />, color: "primary.main", title: t("activity.event.employeeCreated") };
  }
  if (a === "update" && e === "employee") {
    return { icon: <Edit fontSize="small" />, color: "primary.main", title: t("activity.event.employeeUpdated") };
  }
  if (a === "delete" && e === "employee") {
    return { icon: <Delete fontSize="small" />, color: "error.main", title: t("activity.event.employeeDeleted") };
  }
  if (a === "restore" && e === "employee") {
    return { icon: <Undo fontSize="small" />, color: "success.main", title: t("activity.event.employeeRestored") };
  }
  if (a === "create" && e === "employeesalarycomponent") {
    return { icon: <Payments fontSize="small" />, color: "success.main", title: t("activity.event.salaryCreated") };
  }
  if (a === "update" && e === "employeesalarycomponent") {
    return { icon: <Payments fontSize="small" />, color: "primary.main", title: t("activity.event.salaryUpdated") };
  }
  if (a === "create" && e === "employeeleave") {
    return { icon: <EventAvailable fontSize="small" />, color: "info.main", title: t("activity.event.leaveRequested") };
  }
  if (a === "approve" && e === "employeeleave") {
    return { icon: <CheckCircle fontSize="small" />, color: "success.main", title: t("activity.event.leaveApproved") };
  }
  if (a === "reject" && e === "employeeleave") {
    return { icon: <Close fontSize="small" />, color: "error.main", title: t("activity.event.leaveRejected") };
  }
  if (a === "cancel" && e === "employeeleave") {
    return { icon: <Cancel fontSize="small" />, color: "warning.main", title: t("activity.event.leaveCancelled") };
  }
  if (a === "create" && e === "employeedocument") {
    return { icon: <Description fontSize="small" />, color: "success.main", title: t("activity.event.documentAdded") };
  }
  if (a === "delete" && e === "employeedocument") {
    return { icon: <Delete fontSize="small" />, color: "error.main", title: t("activity.event.documentRemoved") };
  }
  if (a === "update" && e === "employeeevaluation") {
    return { icon: <Edit fontSize="small" />, color: "primary.main", title: t("activity.event.evaluationUpdated") };
  }
  if (a === "create" && e === "employeeloan") {
    return { icon: <Payments fontSize="small" />, color: "info.main", title: t("activity.event.loanCreated") };
  }
  if (a === "update" && e === "employeeloan") {
    return { icon: <Payments fontSize="small" />, color: "primary.main", title: t("activity.event.loanUpdated") };
  }
  if (a === "delete" && e === "employeeloan") {
    return { icon: <Delete fontSize="small" />, color: "error.main", title: t("activity.event.loanDeleted") };
  }
  if (a === "resetpassword" && e === "applicationuser") {
    return { icon: <Lock fontSize="small" />, color: "warning.main", title: t("activity.event.passwordReset") };
  }
  if (a === "update" && e === "employeeovertime") {
    return { icon: <Edit fontSize="small" />, color: "primary.main", title: t("activity.event.overtimeUpdated") };
  }
  if (a === "update" && e === "leaveattachment") {
    return { icon: <Description fontSize="small" />, color: "primary.main", title: t("activity.event.attachmentUpdated") };
  }

  if (a === "create") {
    return { icon: <Add fontSize="small" />, color: "success.main", title: t("activity.event.created") };
  }
  if (a === "update") {
    return { icon: <Edit fontSize="small" />, color: "primary.main", title: t("activity.event.updated") };
  }
  if (a === "delete") {
    return { icon: <Delete fontSize="small" />, color: "error.main", title: t("activity.event.deleted") };
  }
  if (a === "approve") {
    return { icon: <CheckCircle fontSize="small" />, color: "success.main", title: t("activity.event.approved") };
  }
  if (a === "reject") {
    return { icon: <Close fontSize="small" />, color: "error.main", title: t("activity.event.rejected") };
  }
  if (a === "cancel") {
    return { icon: <Cancel fontSize="small" />, color: "warning.main", title: t("activity.event.cancelled") };
  }

  return { icon: <Edit fontSize="small" />, color: "text.secondary", title: `${action} ${entityName}` };
}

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

function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDateLabel(key: string, t: (key: string) => string): string {
  if (key === "today") return t("activity.today");
  if (key === "yesterday") return t("activity.yesterday");
  const date = new Date(key);
  return date.toLocaleDateString([], {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function TimelineSkeleton() {
  return (
    <Box sx={{ py: 1 }}>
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
        <EmptyState
          title={t("activity.noPermission")}
          description={t("activity.noPermissionDescription")}
        />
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
                left: 17,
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
                      {formatTime(event.createdOn)}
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
