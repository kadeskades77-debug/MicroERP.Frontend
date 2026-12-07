import { Box, Button, CircularProgress, Tooltip, Typography } from "@mui/material";
import type { ButtonProps } from "@mui/material";
import { isAxiosError } from "axios";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { ConfirmDialog } from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { attendanceSeederKeys } from "../query-keys";
import { useAttendanceSeederStatus } from "../hooks/useAttendanceSeederStatus";
import { useRunAttendanceSeeder } from "../hooks/useRunAttendanceSeeder";

interface AttendanceSeederRunButtonProps {
  variant?: ButtonProps["variant"];
  color?: ButtonProps["color"];
  size?: ButtonProps["size"];
  fullWidth?: boolean;
  disabled?: boolean;
  onRunSettled?: (succeeded: boolean) => void;
}

export function AttendanceSeederRunButton({
  variant = "contained",
  color = "error",
  size = "medium",
  fullWidth = false,
  disabled = false,
  onRunSettled,
}: AttendanceSeederRunButtonProps) {
  const { t } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const queryClient = useQueryClient();
  const runSeeder = useRunAttendanceSeeder();
  const statusQuery = useAttendanceSeederStatus();
  const [dialogOpen, setDialogOpen] = useState(false);

  const statusResult = statusQuery.data ?? null;
  const statusPayload =
    statusResult !== null && statusResult.success ? statusResult.data : null;

  const blockReason =
    statusPayload !== null && statusPayload.isRunning
      ? t("superadmin.seederRun.inProgress")
      : statusPayload !== null && !statusPayload.runtimeEnabled
        ? t("superadmin.seederRun.disabledTooltip")
        : null;

  function handleConfirmRun() {
    if (runSeeder.isPending) return;

    runSeeder.mutate(undefined, {
      onSuccess: (result) => {
        if (result.success) {
          setDialogOpen(false);
          showSuccess(result.message || t("superadmin.seederRun.success"));
          void queryClient.invalidateQueries({
            queryKey: attendanceSeederKeys.all,
          });
          onRunSettled?.(true);
        } else {
          showError(result.message || t("superadmin.runFailed"));
          onRunSettled?.(false);
        }
      },
      onError: (error) => {
        // A 403 means the server refused the operation outright; every
        // other failure (400 business refusals included) carries a
        // message the server wants the operator to read.
        if (isAxiosError(error) && error.response?.status === 403) {
          showError(t("superadmin.notAuthorized"));
        } else {
          showError(getApiErrorMessage(error, t("superadmin.runFailed")));
        }
        onRunSettled?.(false);
      },
    });
  }

  const runButton = (
    <Button
      variant={variant}
      color={color}
      size={size}
      fullWidth={fullWidth}
      disabled={disabled || runSeeder.isPending}
      aria-disabled={blockReason !== null || undefined}
      onClick={() => {
        if (blockReason !== null) return;
        setDialogOpen(true);
      }}
      startIcon={
        runSeeder.isPending ? (
          <CircularProgress size={16} color="inherit" />
        ) : undefined
      }
    >
      {t("superadmin.runSeeder")}
    </Button>
  );

  return (
    <Box sx={{ display: "inline-flex", flexDirection: "column", gap: 0.5 }}>
      <Tooltip title={blockReason ?? ""} arrow>
        <Box component="span">{runButton}</Box>
      </Tooltip>

      {blockReason !== null && (
        <Typography
          variant="caption"
          role="status"
          aria-live="polite"
          sx={{ color: "text.secondary" }}
        >
          {blockReason}
        </Typography>
      )}

      <ConfirmDialog
        open={dialogOpen}
        title={t("superadmin.runConfirmTitle")}
        message={t("superadmin.runConfirmMessage")}
        confirmLabel={t("superadmin.confirm")}
        confirmColor="error"
        loading={runSeeder.isPending}
        onConfirm={handleConfirmRun}
        onCancel={() => setDialogOpen(false)}
      />
    </Box>
  );
}
