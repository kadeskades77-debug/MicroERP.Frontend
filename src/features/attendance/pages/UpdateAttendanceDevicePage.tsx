import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  PageError,
  PageHeader,
  PageLoading,
  SectionCard,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import {
  useAttendanceDevice,
  useUpdateAttendanceDevice,
} from "../hooks/useAttendanceDevices";
import type { UpdateAttendanceDeviceDto } from "../types/attendance.types";
import { ConnectionType } from "../types/attendance.types";
import {
  updateAttendanceDeviceSchema,
  type UpdateAttendanceDeviceFormData,
} from "../schemas/updateAttendanceDeviceSchema";

export function UpdateAttendanceDevicePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const { id } = useParams<{ id: string }>();
  const deviceId = Number(id);

  const { data, isLoading, isError } = useAttendanceDevice(deviceId);
  const updateDevice = useUpdateAttendanceDevice();
  const [serverError, setServerError] = useState("");

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.attendanceDevice.update,
  );

  const device = data?.data;

  const schema = useMemo(() => updateAttendanceDeviceSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateAttendanceDeviceFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: device?.name ?? "",
      ipAddress: device?.ipAddress ?? "",
      location: device?.location ?? "",
      connectionType: device?.connectionType ?? ConnectionType.Network,
      isActiveDevice: device?.isActiveDevice ?? true,
    },
    values: device
      ? {
          name: device.name,
          ipAddress: device.ipAddress ?? "",
          location: device.location ?? "",
          connectionType: device.connectionType,
          isActiveDevice: device.isActiveDevice,
        }
      : undefined,
  });

  const onSubmit = (data: UpdateAttendanceDeviceFormData) => {
    setServerError("");

    const payload: UpdateAttendanceDeviceDto = {};

    if (data.name !== undefined && data.name !== "") {
      payload.name = data.name;
    }
    if (data.ipAddress !== undefined) {
      payload.ipAddress = data.ipAddress || undefined;
    }
    if (data.location !== undefined) {
      payload.location = data.location || undefined;
    }
    if (data.connectionType !== undefined) {
      payload.connectionType = data.connectionType;
    }
    if (data.isActiveDevice !== undefined) {
      payload.isActiveDevice = data.isActiveDevice;
    }

    if (Object.keys(payload).length === 0) {
      navigate("/attendance/devices");
      return;
    }

    updateDevice.mutate(
      { id: deviceId, data: payload },
      {
        onSuccess: (result) => {
          if (result.success) {
            navigate("/attendance/devices");
          } else {
            setServerError(result.message);
          }
        },
        onError: () => {
          const msg = t("attendance.device.updateError");
          setServerError(msg);
          showError(msg);
        },
      },
    );
  };

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !device) {
    return <PageError message={t("attendance.device.loadError")} />;
  }

  if (!canUpdate) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("attendance.device.editTitle")}
          subtitle={t("attendance.device.editSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("attendance.device.title"), to: "/attendance/devices" },
            { label: device.name, to: "/attendance/devices" },
            { label: t("attendance.device.editTitle") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("attendance.device.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
              {t("attendance.device.noPermissionToUpdate")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate("/attendance/devices")}
            >
              {t("attendance.device.back")}
            </Button>
          </Box>
        </SectionCard>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 900 }}>
      <PageHeader
        title={t("attendance.device.editTitle")}
        subtitle={t("attendance.device.editSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("attendance.device.title"), to: "/attendance/devices" },
          { label: device.name, to: "/attendance/devices" },
          { label: t("attendance.device.editTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/attendance/devices")}
            disabled={isSubmitting}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {serverError}
          </Alert>
        )}

        <SectionCard
          title={t("attendance.device.deviceInformation")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.device.deviceName")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.name}
                helperText={errors.name?.message}
                {...register("name")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.device.deviceCode")}
                fullWidth
                disabled
                value={device.deviceCode}
                helperText={t("attendance.device.deviceCode")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.device.ipAddress")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.ipAddress}
                helperText={errors.ipAddress?.message}
                {...register("ipAddress")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.device.location")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.location}
                helperText={errors.location?.message}
                {...register("location")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl
                fullWidth
                error={!!errors.connectionType}
                disabled={isSubmitting}
              >
                <InputLabel>
                  {t("attendance.device.connectionType")}
                </InputLabel>
                <Select
                  label={t("attendance.device.connectionType")}
                  {...register("connectionType")}
                >
                  <MenuItem value={ConnectionType.Network}>
                    {t("attendance.device.network")}
                  </MenuItem>
                  <MenuItem value={ConnectionType.API}>
                    {t("attendance.device.api")}
                  </MenuItem>
                  <MenuItem value={ConnectionType.FileImport}>
                    {t("attendance.device.fileImport")}
                  </MenuItem>
                </Select>
                {errors.connectionType && (
                  <FormHelperText>
                    {errors.connectionType.message}
                  </FormHelperText>
                )}
              </FormControl>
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
            sx={{ minWidth: 140 }}
          >
            {isSubmitting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("common.save")
            )}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
