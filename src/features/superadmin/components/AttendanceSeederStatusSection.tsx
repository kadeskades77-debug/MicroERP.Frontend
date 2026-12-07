import Refresh from "@mui/icons-material/Refresh";
import { Box, Button, IconButton } from "@mui/material";
import type { SxProps } from "@mui/material/styles";

import { useTranslation } from "../../../app/i18n";
import {
  DetailRow,
  LoadingSkeleton,
  PageError,
  SectionCard,
  StatusBadge,
} from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAttendanceSeederStatus } from "../hooks/useAttendanceSeederStatus";

interface AttendanceSeederStatusSectionProps {
  title?: string;
  sx?: SxProps;
}

export function AttendanceSeederStatusSection({
  title,
  sx,
}: AttendanceSeederStatusSectionProps) {
  const { t } = useTranslation();
  const statusQuery = useAttendanceSeederStatus();

  const result = statusQuery.data ?? null;
  const payload =
    result !== null && result.success ? result.data : null;

  return (
    <SectionCard
      title={title ?? t("superadmin.seederStatus.title")}
      subtitle={t("superadmin.seederStatus.subtitle")}
      titleComponent="h3"
      action={
        <IconButton
          aria-label={t("common.refresh")}
          onClick={() => void statusQuery.refetch()}
          disabled={statusQuery.isFetching}
          size="small"
        >
          <Refresh fontSize="small" />
        </IconButton>
      }
      sx={sx ?? undefined}
    >
      {statusQuery.isError ? (
        <PageError
          message={getApiErrorMessage(
            statusQuery.error,
            t("superadmin.seederStatus.loadError"),
          )}
          action={
            <Button
              size="small"
              onClick={() => void statusQuery.refetch()}
              disabled={statusQuery.isFetching}
            >
              {t("common.retry")}
            </Button>
          }
        />
      ) : result !== null && payload === null ? (
        <PageError
          message={
            result.message || t("superadmin.seederStatus.unavailable")
          }
        />
      ) : payload ? (
        <Box
          role="status"
          aria-live="polite"
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
          }}
        >
          <DetailRow
            label={t("superadmin.seederStatus.runtimeEnabledLabel")}
            value={
              <StatusBadge
                label={
                  payload.runtimeEnabled
                    ? t("superadmin.seederStatus.runtimeEnabledOn")
                    : t("superadmin.seederStatus.runtimeEnabledOff")
                }
                variant={payload.runtimeEnabled ? "success" : "default"}
              />
            }
          />
          <DetailRow
            label={t("superadmin.seederStatus.isRunningLabel")}
            value={
              <StatusBadge
                label={
                  payload.isRunning
                    ? t("superadmin.seederStatus.runningValue")
                    : t("superadmin.seederStatus.idleValue")
                }
                variant={payload.isRunning ? "warning" : "default"}
              />
            }
          />
        </Box>
      ) : statusQuery.isPending ? (
        <LoadingSkeleton rows={2} columns={2} />
      ) : null}
    </SectionCard>
  );
}
