import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Autocomplete,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import { useId, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { getLocalizedName } from "../../employee/types/employee.types";
import { useCreateEmployeeAttendanceDevice } from "../hooks/useEmployeeAttendanceDevices";
import {
  addEmployeeToDeviceSchema,
  type AddEmployeeToDeviceFormData,
} from "../schemas/addEmployeeToDeviceSchema";

interface AddEmployeeToDeviceDialogProps {
  open: boolean;
  deviceId: number;
  deviceName: string;
  onClose: () => void;
}

export function AddEmployeeToDeviceDialog({
  open,
  deviceId,
  deviceName,
  onClose,
}: AddEmployeeToDeviceDialogProps) {
  const { t, language } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const createMapping = useCreateEmployeeAttendanceDevice();
  const { data: employeeLookupData, isLoading: employeesLoading } =
    useEmployeeLookup();
  const employees = employeeLookupData?.data ?? [];
  const [serverError, setServerError] = useState("");
  const titleId = useId();
  const descriptionId = useId();

  const schema = useMemo(() => addEmployeeToDeviceSchema(t), [t]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddEmployeeToDeviceFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      employeeId: 0,
      attendanceDeviceId: deviceId,
      deviceEmployeeId: "",
    },
  });

  function handleClose() {
    reset();
    setServerError("");
    onClose();
  }

  function onSubmit(data: AddEmployeeToDeviceFormData) {
    setServerError("");

    createMapping.mutate(
      {
        employeeId: data.employeeId,
        attendanceDeviceId: deviceId,
        deviceEmployeeId: data.deviceEmployeeId,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("attendance.deviceEmployee.addSuccess"));
            handleClose();
          } else {
            setServerError(
              result.message || t("attendance.deviceEmployee.addError"),
            );
          }
        },
        onError: () => {
          setServerError(t("attendance.deviceEmployee.addError"));
          showError(t("attendance.deviceEmployee.addError"));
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
        {t("attendance.deviceEmployee.addTitle")}
      </DialogTitle>
      <DialogContent>
        <Typography
          id={descriptionId}
          variant="body2"
          sx={{ mb: 2, color: "text.secondary" }}
        >
          {t("attendance.deviceEmployee.addDescription")}
        </Typography>

        <Typography variant="body2" sx={{ mb: 2, fontWeight: 500 }}>
          {t("attendance.device.deviceName")}: {deviceName}
        </Typography>

        {serverError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {serverError}
          </Alert>
        )}

        <form id="add-employee-device-form" onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name="employeeId"
            control={control}
            render={({ field }) => (
              <Autocomplete
                options={employees}
                getOptionLabel={(option) =>
                  getLocalizedName(option, language)
                }
                isOptionEqualToValue={(option, value) =>
                  Number(option.value) === Number(value)
                }
                loading={employeesLoading}
                onChange={(_event, newValue) => {
                  field.onChange(newValue ? Number(newValue.value) : 0);
                }}
                sx={{ mb: 2, mt: 1 }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t("attendance.deviceEmployee.employee")}
                    error={!!errors.employeeId}
                    helperText={
                      errors.employeeId?.message
                        ? t("common.required")
                        : undefined
                    }
                    placeholder={t("common.search")}
                  />
                )}
              />
            )}
          />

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
                sx={{ mb: 1 }}
                placeholder={t("attendance.deviceEmployee.deviceEmployeeIdPlaceholder")}
              />
            )}
          />
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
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
          form="add-employee-device-form"
          variant="contained"
          disabled={createMapping.isPending}
        >
          {createMapping.isPending ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            t("common.save")
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
