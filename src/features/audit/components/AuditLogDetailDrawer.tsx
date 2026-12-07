import {
  Box,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  Typography,
} from "@mui/material";
import { useId } from "react";

import { formatDateTime, useTranslation } from "../../../app/i18n";
import { DetailRow, PageError } from "../../../components";
import { useAuditLog } from "../hooks/useAuditLog";

interface AuditLogDetailDrawerProps {
  open: boolean;
  auditLogId: number | null;
  onClose: () => void;
}

function parseJsonSafe(json: string | null): Record<string, unknown> | null {
  if (!json) return null;
  try {
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

const SENSITIVE_KEYS = new Set([
  "password",
  "passwordhash",
  "passwordhashes",
  "token",
  "accesstoken",
  "refreshtoken",
  "secret",
  "securitystamp",
  "concurrencystamp",
]);

function filterSensitiveValues(
  data: Record<string, unknown> | null,
): Record<string, unknown> | null {
  if (!data) return null;
  const filtered: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      filtered[key] = "[REDACTED]";
    } else {
      filtered[key] = value;
    }
  }
  return filtered;
}

export function AuditLogDetailDrawer({
  open,
  auditLogId,
  onClose,
}: AuditLogDetailDrawerProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError, error } = useAuditLog(auditLogId ?? 0);
  const titleId = useId();

  const detail = data?.data;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          "aria-labelledby": titleId,
          sx: {
            width: { xs: "100%", sm: 480 },
            maxWidth: "100vw",
          },
        },
      }}
    >
      <Box sx={{ p: 3 }}>
        <Typography id={titleId} variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
          {t("auditLogs.detailTitle")}
        </Typography>
        <Typography
          variant="body2"
          sx={{ color: "text.secondary", mb: 2 }}
        >
          {t("auditLogs.detailSubtitle")}
        </Typography>

        <Divider sx={{ mb: 3 }} />

        {isLoading ? (
          <Box
            role="status"
            aria-label={t("common.loading")}
            sx={{ display: "flex", justifyContent: "center", py: 6 }}
          >
            <CircularProgress size={24} />
          </Box>
        ) : isError ? (
          <PageError message={error?.message ?? t("auditLogs.loadError")} />
        ) : detail ? (
          <>
            <DetailRow
              label={t("auditLogs.dateTime")}
              value={formatDateTime(detail.createdOn)}
              sx={{ mb: 2 }}
            />
            <DetailRow
              label={t("auditLogs.user")}
              value={detail.userName ?? t("activity.system")}
              sx={{ mb: 2 }}
            />
            <DetailRow
              label={t("auditLogs.action")}
              sx={{ mb: 2 }}
              value={
                <Chip
                  label={detail.action}
                  size="small"
                  color={
                    detail.action === "Delete"
                      ? "error"
                      : detail.action === "Create"
                        ? "success"
                        : detail.action === "Update"
                          ? "primary"
                          : "default"
                  }
                  variant="outlined"
                />
              }
            />
            <DetailRow
              label={t("auditLogs.entity")}
              value={detail.entityName}
              sx={{ mb: 2 }}
            />
            <DetailRow
              label={t("auditLogs.entityId")}
              value={detail.entityId ?? "—"}
              sx={{ mb: 2 }}
            />
            <DetailRow
              label={t("auditLogs.ipAddress")}
              value={detail.ipAddress ? <span dir="ltr">{detail.ipAddress}</span> : "—"}
              sx={{ mb: 2 }}
            />
            <DetailRow
              label={t("auditLogs.userAgent")}
              sx={{ mb: 2 }}
              value={
                <Typography
                  variant="body2"
                  sx={{
                    wordBreak: "break-all",
                    color: "text.secondary",
                    fontSize: "0.8125rem",
                  }}
                >
                  <span dir="ltr">{detail.userAgent ?? "—"}</span>
                </Typography>
              }
            />

            {detail.oldValues && (
              <DetailRow
                label={t("auditLogs.oldValues")}
                sx={{ mb: 2 }}
                value={
                  <Box
                    component="pre"
                    sx={{
                      p: 1.5,
                      borderRadius: 1,
                      backgroundColor: "action.hover",
                      fontFamily: "monospace",
                      fontSize: "0.8125rem",
                      overflow: "auto",
                      maxHeight: 200,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-all",
                      m: 0,
                    }}
                  >
                    {JSON.stringify(
                      filterSensitiveValues(
                        parseJsonSafe(detail.oldValues),
                      ),
                      null,
                      2,
                    )}
                  </Box>
                }
              />
            )}

            {detail.newValues && (
              <DetailRow
                label={t("auditLogs.newValues")}
                sx={{ mb: 2 }}
                value={
                  <Box
                    component="pre"
                    sx={{
                      p: 1.5,
                      borderRadius: 1,
                      backgroundColor: "action.hover",
                      fontFamily: "monospace",
                      fontSize: "0.8125rem",
                      overflow: "auto",
                      maxHeight: 200,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-all",
                      m: 0,
                    }}
                  >
                    {JSON.stringify(
                      filterSensitiveValues(
                        parseJsonSafe(detail.newValues),
                      ),
                      null,
                      2,
                    )}
                  </Box>
                }
              />
            )}
          </>
        ) : (
          <Typography variant="body2" sx={{ color: "text.secondary", py: 4, textAlign: "center" }}>
            {t("common.noData")}
          </Typography>
        )}
      </Box>
    </Drawer>
  );
}
