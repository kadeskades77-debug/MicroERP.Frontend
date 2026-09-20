import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { PageHeader, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useAttendanceDeviceLookup, useEmployeesByDevice } from "../hooks/useEmployeeAttendanceDevices";
import { useReceiveAttendanceLog } from "../hooks/useAttendanceDevices";
import {
  receiveAttendanceLogSchema,
  type ReceiveAttendanceLogFormData,
} from "../schemas/receiveAttendanceLogSchema";
import { AttendanceLogType } from "../types/attendance.types";

export function ReceiveAttendanceLogsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const receiveLog = useReceiveAttendanceLog();

  const canReceiveLogs = hasPermission(
    currentUser?.permissions,
    permissions.attendanceDevice.receiveLogs,
  );

  const { data: deviceLookupData, isLoading: devicesLoading } =
    useAttendanceDeviceLookup();

  const [selectedDeviceId, setSelectedDeviceId] = useState<number>(0);

  const { data: employeesData, isLoading: employeesLoading } =
    useEmployeesByDevice(selectedDeviceId);

  const [submitted, setSubmitted] = useState(false);

  const devices = deviceLookupData?.data ?? [];
  const employees = employeesData?.data ?? [];

  const schema = useMemo(() => receiveAttendanceLogSchema(t), [t]);

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReceiveAttendanceLogFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      attendanceDeviceId: 0,
      deviceEmployeeId: "",
      logTime: "",
      type: AttendanceLogType.CheckIn,
      transactionId: "",
      rawData: "",
    },
  });

  const watchedDeviceId = watch("attendanceDeviceId");

  useEffect(() => {
    if (watchedDeviceId && watchedDeviceId !== selectedDeviceId) {
      setSelectedDeviceId(watchedDeviceId);
      reset((prev) => ({
        ...prev,
        deviceEmployeeId: "",
      }));
    }
  }, [watchedDeviceId, selectedDeviceId, reset]);

  function onSubmit(data: ReceiveAttendanceLogFormData) {
    receiveLog.mutate(
      {
        attendanceDeviceId: data.attendanceDeviceId,
        deviceEmployeeId: data.deviceEmployeeId,
        logTime: data.logTime,
        type: data.type,
        transactionId: data.transactionId || undefined,
        rawData: data.rawData || undefined,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("attendance.receiveLogs.successMessage"));
            setSubmitted(true);
          } else {
            showError(
              result.message || t("attendance.receiveLogs.errorMessage"),
            );
          }
        },
        onError: () => {
          showError(t("attendance.receiveLogs.errorMessage"));
        },
      },
    );
  }

  function handleReset() {
    setSubmitted(false);
    reset({
      attendanceDeviceId: 0,
      deviceEmployeeId: "",
      logTime: "",
      type: AttendanceLogType.CheckIn,
      transactionId: "",
      rawData: "",
    });
    setSelectedDeviceId(0);
  }

  if (!canReceiveLogs) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("attendance.receiveLogs.title")}
          subtitle={t("attendance.receiveLogs.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            {
              label: t("attendance.device.title"),
              to: "/attendance/devices",
            },
            { label: t("attendance.receiveLogs.title") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography
              variant="h6"
              sx={{ color: "text.secondary", mb: 1 }}
            >
              {t("attendance.receiveLogs.accessDenied")}
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: "text.secondary", mb: 3 }}
            >
              {t("attendance.receiveLogs.noPermission")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate("/attendance/devices")}
            >
              {t("attendance.receiveLogs.back")}
            </Button>
          </Box>
        </SectionCard>
      </Box>
    );
  }

  if (submitted) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("attendance.receiveLogs.title")}
          subtitle={t("attendance.receiveLogs.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            {
              label: t("attendance.device.title"),
              to: "/attendance/devices",
            },
            { label: t("attendance.receiveLogs.title") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Alert
              severity="success"
              sx={{ mb: 3, borderRadius: 2, maxWidth: 500, mx: "auto" }}
            >
              <Typography variant="h6" sx={{ mb: 0.5 }}>
                {t("attendance.receiveLogs.successTitle")}
              </Typography>
              <Typography variant="body2">
                {t("attendance.receiveLogs.successMessage")}
              </Typography>
            </Alert>
            <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center" }}>
              <Button variant="contained" onClick={handleReset}>
                {t("attendance.receiveLogs.submit")}
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate("/attendance/devices")}
                sx={{ borderColor: "divider", color: "text.secondary" }}
              >
                {t("attendance.receiveLogs.back")}
              </Button>
            </Box>
          </Box>
        </SectionCard>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 900 }}>
      <PageHeader
        title={t("attendance.receiveLogs.title")}
        subtitle={t("attendance.receiveLogs.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          {
            label: t("attendance.device.title"),
            to: "/attendance/devices",
          },
          { label: t("attendance.receiveLogs.title") },
        ]}
      />

      <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
        {t("attendance.receiveLogs.pageDescription")}
      </Alert>

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <SectionCard
          title={t("attendance.receiveLogs.title")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="attendanceDeviceId"
                control={control}
                render={({ field }) => (
                  <FormControl
                    fullWidth
                    error={!!errors.attendanceDeviceId}
                    disabled={isSubmitting || devicesLoading}
                  >
                    <InputLabel>
                      {t("attendance.receiveLogs.deviceLabel")}
                    </InputLabel>
                    <Select
                      label={t("attendance.receiveLogs.deviceLabel")}
                      value={field.value || ""}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        field.onChange(val);
                      }}
                    >
                      <MenuItem value={0} disabled>
                        {t("attendance.receiveLogs.devicePlaceholder")}
                      </MenuItem>
                      {devices.map(
                        (device: { value: string; text: string }) => (
                          <MenuItem
                            key={device.value}
                            value={Number(device.value)}
                          >
                            {device.text}
                          </MenuItem>
                        ),
                      )}
                    </Select>
                    {errors.attendanceDeviceId && (
                      <FormHelperText>
                        {errors.attendanceDeviceId.message}
                      </FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="deviceEmployeeId"
                control={control}
                render={({ field }) => (
                  <FormControl
                    fullWidth
                    error={!!errors.deviceEmployeeId}
                    disabled={
                      isSubmitting ||
                      !selectedDeviceId ||
                      employeesLoading
                    }
                  >
                    <InputLabel>
                      {t("attendance.receiveLogs.employeeLabel")}
                    </InputLabel>
                    <Select
                      label={t("attendance.receiveLogs.employeeLabel")}
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                    >
                      <MenuItem value="" disabled>
                        {t("attendance.receiveLogs.employeePlaceholder")}
                      </MenuItem>
                      {employees.map(
                        (emp: {
                          id: number;
                          employeeName: string;
                          deviceEmployeeId: string;
                        }) => (
                          <MenuItem
                            key={emp.id}
                            value={emp.deviceEmployeeId}
                          >
                            {emp.employeeName} ({emp.deviceEmployeeId})
                          </MenuItem>
                        ),
                      )}
                    </Select>
                    {errors.deviceEmployeeId && (
                      <FormHelperText>
                        {errors.deviceEmployeeId.message}
                      </FormHelperText>
                    )}
                    {!errors.deviceEmployeeId &&
                      selectedDeviceId > 0 &&
                      employees.length === 0 &&
                      !employeesLoading && (
                        <FormHelperText>
                          {t(
                            "attendance.receiveLogs.noEmployeesForDevice",
                          )}
                        </FormHelperText>
                      )}
                  </FormControl>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <FormControl
                    component="fieldset"
                    error={!!errors.type}
                    disabled={isSubmitting}
                  >
                    <Typography
                      variant="body2"
                      sx={{ mb: 1, fontWeight: 500 }}
                    >
                      {t("attendance.receiveLogs.logTypeLabel")}
                    </Typography>
                    <RadioGroup
                      row
                      value={field.value}
                      onChange={(e) =>
                        field.onChange(Number(e.target.value))
                      }
                    >
                      <FormControlLabel
                        value={AttendanceLogType.CheckIn}
                        control={<Radio size="small" />}
                        label={t("attendance.receiveLogs.logTypeCheckIn")}
                      />
                      <FormControlLabel
                        value={AttendanceLogType.CheckOut}
                        control={<Radio size="small" />}
                        label={t(
                          "attendance.receiveLogs.logTypeCheckOut",
                        )}
                      />
                    </RadioGroup>
                    {errors.type && (
                      <FormHelperText>
                        {errors.type.message}
                      </FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="logTime"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.receiveLogs.logTimeLabel")}
                    type="datetime-local"
                    fullWidth
                    disabled={isSubmitting}
                    slotProps={{ inputLabel: { shrink: true } }}
                    error={!!errors.logTime}
                    helperText={errors.logTime?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.receiveLogs.transactionIdLabel")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.transactionId}
                helperText={
                  errors.transactionId?.message ??
                  t("attendance.receiveLogs.transactionIdHint")
                }
                {...register("transactionId")}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("attendance.receiveLogs.rawDataLabel")}
                fullWidth
                multiline
                rows={3}
                disabled={isSubmitting}
                error={!!errors.rawData}
                helperText={
                  errors.rawData?.message ??
                  t("attendance.receiveLogs.rawDataHint")
                }
                placeholder={t("attendance.receiveLogs.rawDataPlaceholder")}
                {...register("rawData")}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 1.5,
            mt: 3,
          }}
        >
          <Button
            variant="outlined"
            onClick={() => navigate("/attendance/devices")}
            disabled={isSubmitting}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
            sx={{ minWidth: 160 }}
          >
            {isSubmitting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("attendance.receiveLogs.submit")
            )}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
