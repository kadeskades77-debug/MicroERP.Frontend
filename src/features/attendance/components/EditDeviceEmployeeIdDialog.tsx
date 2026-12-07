import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useId, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useUpdateEmployeeAttendanceDevice } from "../hooks/useEmployeeAttendanceDevices";
import {
  editDeviceEmployeeIdSchema,
  type EditDeviceEmployeeIdFormData,
} from "../schemas/editDeviceEmployeeIdSchema";
import type { EmployeeAttendanceDeviceDto } from "../types/attendance.types";

interface EditDeviceEmployeeIdDialogProps {
  open: boolean;
  mapping: EmployeeAttendanceDeviceDto | null;
  onClose: () => void;
}

export function EditDeviceEmployeeIdDialog({
  open,
  mapping,
  onClose,
}: EditDeviceEmployeeIdDialogProps) {
  const { t } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const updateMapping = useUpdateEmployeeAttendanceDevice();
  const [serverError, setServerError] = useState("");
  const titleId = useId();
  const descriptionId = useId();

  const schema = useMemo(() => editDeviceEmployeeIdSchema(t), [t]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditDeviceEmployeeIdFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      deviceEmployeeId: "",
    },
  });

  useEffect(() => {
    if (mapping) {
      reset({ deviceEmployeeId: mapping.deviceEmployeeId });
    }
  }, [mapping, reset]);

  function handleClose() {
    reset({ deviceEmployeeId: mapping?.deviceEmployeeId ?? "" });
    setServerError("");
    onClose();
  }

  function onSubmit(data: EditDeviceEmployeeIdFormData) {
    if (!mapping) return;

    const trimmed = data.deviceEmployeeId.trim();

    if (trimmed === mapping.deviceEmployeeId) {
      handleClose();
      return;
    }

    setServerError("");

    updateMapping.mutate(
      {
        id: mapping.id,
        data: { deviceEmployeeId: trimmed },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("attendance.deviceEmployee.updateSuccess"));
            handleClose();
          } else {
            setServerError(
              result.message || t("attendance.deviceEmployee.updateError"),
            );
          }
        },
        onError: () => {
          setServerError(t("attendance.deviceEmployee.updateError"));
          showError(t("attendance.deviceEmployee.updateError"));
        },
      },
    );
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <DialogTitle id={titleId} sx={{ fontWeight: 600 }}>
        {t("attendance.deviceEmployee.editTitle")}
      </DialogTitle>
      <DialogContent>
        <Typography
          id={descriptionId}
          variant="body2"
          sx={{ mb: 2, color: "text.secondary" }}
        >
          {t("attendance.deviceEmployee.editDescription")}
        </Typography>

        {mapping && (
          <>
            <Typography variant="body2" sx={{ mb: 0.5 }}>
              {t("attendance.deviceEmployee.employee")}:
              <strong> {mapping.employeeName}</strong>
            </Typography>
            <Typography variant="body2" sx={{ mb: 2, color: "text.secondary" }}>
              {t("attendance.device.deviceName")}:
              <strong> {mapping.deviceName}</strong>
            </Typography>
          </>
        )}

        {serverError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {serverError}
          </Alert>
        )}

        <form id="edit-device-employee-id-form" onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name="deviceEmployeeId"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("attendance.deviceEmployee.deviceEmployeeId")}
                fullWidth
                error={!!errors.deviceEmployeeId}
                helperText={errors.deviceEmployeeId?.message}
                disabled={updateMapping.isPending}
                autoFocus
                sx={{ mt: 1 }}
              />
            )}
          />
          <Typography variant="caption" sx={{ color: "text.secondary", mt: 0.5, display: "block" }}>
            {t("attendance.deviceEmployee.deviceEmployeeIdHint")}
          </Typography>
        </form>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={handleClose} sx={{ color: "text.secondary" }}>
          {t("common.cancel")}
        </Button>
        <Button
          type="submit"
          form="edit-device-employee-id-form"
          variant="contained"
          disabled={updateMapping.isPending}
        >
          {updateMapping.isPending ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            t("common.save")
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
