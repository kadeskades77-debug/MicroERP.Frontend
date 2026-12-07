import { Alert, Box, Button, CircularProgress } from "@mui/material";
import type { SxProps } from "@mui/material/styles";

import { useTranslation } from "../../../app/i18n";
import {
  DetailRow,
  EmptyState,
  PageError,
  SectionCard,
  StatusBadge,
} from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAttendanceSeederPreflight } from "../hooks/useAttendanceSeederPreflight";

interface AttendanceSeederPreflightPanelProps {
  disabled?: boolean;
  sx?: SxProps;
}

export function AttendanceSeederPreflightPanel({
  disabled = false,
  sx,
}: AttendanceSeederPreflightPanelProps) {
  const { t } = useTranslation();
  const preflightQuery = useAttendanceSeederPreflight();

  const result = preflightQuery.data ?? null;
  const payload = result !== null && result.success ? result.data : null;

  const checkButton = (
    <Button
      variant="contained"
      onClick={() => void preflightQuery.refetch()}
      disabled={disabled || preflightQuery.isFetching}
      aria-busy={preflightQuery.isFetching}
      startIcon={
        preflightQuery.isFetching ? (
          <CircularProgress size={16} color="inherit" />
        ) : undefined
      }
    >
      {preflightQuery.isFetching
        ? t("superadmin.seederPreflight.checking")
        : t("superadmin.seederPreflight.checkReadiness")}
    </Button>
  );

  return (
    <SectionCard
      title={t("superadmin.seederPreflight.title")}
      subtitle={t("superadmin.seederPreflight.subtitle")}
      titleComponent="h3"
      sx={sx ?? undefined}
    >
      {preflightQuery.isError ? (
        <PageError
          message={getApiErrorMessage(
            preflightQuery.error,
            t("superadmin.seederPreflight.loadError"),
          )}
          action={
            <Button
              size="small"
              onClick={() => void preflightQuery.refetch()}
              disabled={preflightQuery.isFetching}
            >
              {t("common.retry")}
            </Button>
          }
        />
      ) : result !== null && payload === null ? (
        <PageError
          message={
            result.message || t("superadmin.seederPreflight.loadError")
          }
          action={checkButton}
        />
      ) : payload ? (
        <Box
          role="status"
          aria-live="polite"
          sx={{ display: "flex", flexDirection: "column", gap: 2 }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
            }}
          >
            <DetailRow
              label={t("superadmin.seederPreflight.devicePresentLabel")}
              value={
                <StatusBadge
                  label={
                    payload.devicePresent
                      ? t("superadmin.seederPreflight.devicePresentYes")
                      : t("superadmin.seederPreflight.devicePresentNo")
                  }
                  variant={payload.devicePresent ? "success" : "danger"}
                />
              }
            />
            <DetailRow
              label={t("superadmin.seederPreflight.readyToRunLabel")}
              value={
                <StatusBadge
                  label={
                    payload.readyToRun
                      ? t("superadmin.seederPreflight.readyToRunYes")
                      : t("superadmin.seederPreflight.readyToRunNo")
                  }
                  variant={payload.readyToRun ? "success" : "warning"}
                />
              }
            />
          </Box>

          {payload.blockReason && (
            <Alert severity="warning">
              {t(
                `superadmin.seederPreflight.blockReason.${payload.blockReason}`,
              )}
            </Alert>
          )}

          <Alert severity="info">
            {t("superadmin.seederPreflight.advisory")}
          </Alert>

          {checkButton}
        </Box>
      ) : (
        <EmptyState
          titleComponent="h4"
          title={t("superadmin.seederPreflight.idleTitle")}
          description={t("superadmin.seederPreflight.idleDescription")}
          action={checkButton}
        />
      )}
    </SectionCard>
  );
}
