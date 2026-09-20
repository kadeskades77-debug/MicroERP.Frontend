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
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { PageHeader, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useCreateAttendanceDevice } from "../hooks/useAttendanceDevices";
import {
  createAttendanceDeviceSchema,
  type CreateAttendanceDeviceFormData,
} from "../schemas/createAttendanceDeviceSchema";
import { ConnectionType } from "../types/attendance.types";

export function CreateAttendanceDevicePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const createDevice = useCreateAttendanceDevice();
  const [serverError, setServerError] = useState("");

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.attendanceDevice.create,
  );

  const schema = useMemo(() => createAttendanceDeviceSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateAttendanceDeviceFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      deviceCode: "",
      ipAddress: "",
      location: "",
      connectionType: ConnectionType.Network,
    },
  });

  const onSubmit = (data: CreateAttendanceDeviceFormData) => {
    setServerError("");

    createDevice.mutate(
      {
        name: data.name,
        deviceCode: data.deviceCode,
        ipAddress: data.ipAddress || undefined,
        location: data.location || undefined,
        connectionType: data.connectionType,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            navigate("/attendance/devices");
          } else {
            setServerError(result.message);
          }
        },
        onError: () => {
          const msg = t("attendance.device.createError");
          setServerError(msg);
          showError(msg);
        },
      },
    );
  };

  if (!canCreate) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("attendance.device.createTitle")}
          subtitle={t("attendance.device.createSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("attendance.device.title"), to: "/attendance/devices" },
            { label: t("attendance.device.createTitle") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("attendance.device.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
              {t("attendance.device.noPermissionToCreate")}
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
        title={t("attendance.device.createTitle")}
        subtitle={t("attendance.device.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("attendance.device.title"), to: "/attendance/devices" },
          { label: t("attendance.device.createTitle") },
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
                disabled={isSubmitting}
                error={!!errors.deviceCode}
                helperText={errors.deviceCode?.message}
                {...register("deviceCode")}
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
                  defaultValue={ConnectionType.Network}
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
