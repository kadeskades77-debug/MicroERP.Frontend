import {
  Box,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  Typography,
} from "@mui/material";

import { useTranslation } from "../../../app/i18n";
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

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, mb: 2 }}>
      <Typography
        variant="caption"
        sx={{ color: "text.secondary", fontWeight: 600 }}
      >
        {label}
      </Typography>
      <Typography variant="body2">{value ?? "—"}</Typography>
    </Box>
  );
}

export function AuditLogDetailDrawer({
  open,
  auditLogId,
  onClose,
}: AuditLogDetailDrawerProps) {
  const { t } = useTranslation();
  const { data, isLoading } = useAuditLog(auditLogId ?? 0);

  const detail = data?.data;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: { xs: "100%", sm: 480 },
            maxWidth: "100vw",
          },
        },
      }}
    >
      <Box sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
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
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress size={24} />
          </Box>
        ) : detail ? (
          <>
            <DetailRow
              label={t("auditLogs.dateTime")}
              value={new Date(detail.createdOn).toLocaleString()}
            />
            <DetailRow
              label={t("auditLogs.user")}
              value={detail.userName ?? "System"}
            />
            <DetailRow
              label={t("auditLogs.action")}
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
            />
            <DetailRow
              label={t("auditLogs.entityId")}
              value={detail.entityId ?? "—"}
            />
            <DetailRow
              label={t("auditLogs.ipAddress")}
              value={detail.ipAddress ?? "—"}
            />
            <DetailRow
              label={t("auditLogs.userAgent")}
              value={
                <Typography
                  variant="body2"
                  sx={{
                    wordBreak: "break-all",
                    color: "text.secondary",
                    fontSize: "0.8125rem",
                  }}
                >
                  {detail.userAgent ?? "—"}
                </Typography>
              }
            />

            {detail.oldValues && (
              <Box sx={{ mb: 2 }}>
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary", fontWeight: 600, display: "block", mb: 0.5 }}
                >
                  {t("auditLogs.oldValues")}
                </Typography>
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
              </Box>
            )}

            {detail.newValues && (
              <Box sx={{ mb: 2 }}>
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary", fontWeight: 600, display: "block", mb: 0.5 }}
                >
                  {t("auditLogs.newValues")}
                </Typography>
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
              </Box>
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
