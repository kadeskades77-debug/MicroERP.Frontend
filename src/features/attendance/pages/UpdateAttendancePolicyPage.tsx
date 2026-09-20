import { useEffect, useMemo } from "react";

import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
  useAttendancePolicy,
  useUpdateAttendancePolicy,
} from "../hooks/useAttendancePolicies";
import {
  updateAttendancePolicySchema,
  type UpdateAttendancePolicyFormData,
} from "../schemas/attendancePolicySchemas";

export function UpdateAttendancePolicyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const policyId = Number(id);

  const { data, isLoading, isError, error } = useAttendancePolicy(policyId);
  const updateMutation = useUpdateAttendancePolicy();

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.attendance.update,
  );

  const policy = data?.data ?? data;

  const schema = useMemo(() => updateAttendancePolicySchema(t), [t]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdateAttendancePolicyFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      workStartHour: "08:00",
      workEndHour: "17:00",
      gracePeriodMinutes: 0,
      maxLateMinutes: 0,
      deductPerLateMinute: 0,
      maxEarlyLeaveMinutes: 0,
      deductPerEarlyLeaveMinute: 0,
      maxAbsentDays: 0,
      absentPenaltyPoints: 0,
      overtimeRate: 0,
      weekendOvertimeRate: 0,
      holidayOvertimeRate: 0,
      isActive: true,
    },
  });

  useEffect(() => {
    if (policy && "id" in policy) {
      reset({
        name: policy.name,
        workStartHour: policy.workStartHour,
        workEndHour: policy.workEndHour,
        gracePeriodMinutes: policy.gracePeriodMinutes,
        maxLateMinutes: policy.maxLateMinutes,
        deductPerLateMinute: policy.deductPerLateMinute,
        maxEarlyLeaveMinutes: policy.maxEarlyLeaveMinutes,
        deductPerEarlyLeaveMinute: policy.deductPerEarlyLeaveMinute,
        maxAbsentDays: policy.maxAbsentDays,
        absentPenaltyPoints: policy.absentPenaltyPoints,
        overtimeRate: policy.overtimeRate,
        weekendOvertimeRate: policy.weekendOvertimeRate,
        holidayOvertimeRate: policy.holidayOvertimeRate,
        isActive: policy.isActive,
      });
    }
  }, [policy, reset]);

  if (!canUpdate) {
    return (
      <Box sx={{ maxWidth: 800 }}>
        <PageHeader
          title={t("attendance.policy.editTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("attendance.policy.title"), to: "/attendance/policies" },
            { label: t("attendance.policy.editTitle") },
          ]}
        />
        <SectionCard sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="body1" color="text.secondary">
            {t("attendance.policy.noPermissionToUpdate")}
          </Typography>
        </SectionCard>
      </Box>
    );
  }

  if (isLoading) return <PageLoading />;
  if (isError || !policy || !("id" in policy))
    return (
      <PageError message={error?.message ?? t("attendance.policy.loadError")} />
    );

  function onSubmit(data: UpdateAttendancePolicyFormData) {
    updateMutation.mutate(
      {
        id: policyId,
        request: {
          name: data.name,
          workStartHour: data.workStartHour,
          workEndHour: data.workEndHour,
          gracePeriodMinutes: data.gracePeriodMinutes,
          maxLateMinutes: data.maxLateMinutes,
          deductPerLateMinute: data.deductPerLateMinute,
          maxEarlyLeaveMinutes: data.maxEarlyLeaveMinutes,
          deductPerEarlyLeaveMinute: data.deductPerEarlyLeaveMinute,
          maxAbsentDays: data.maxAbsentDays,
          absentPenaltyPoints: data.absentPenaltyPoints,
          overtimeRate: data.overtimeRate,
          weekendOvertimeRate: data.weekendOvertimeRate,
          holidayOvertimeRate: data.holidayOvertimeRate,
          isActive: data.isActive,
        },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("attendance.policy.updateSuccess"));
            void navigate("/attendance/policies");
          } else {
            showError(result.message || t("attendance.policy.updateError"));
          }
        },
        onError: () => {
          showError(t("attendance.policy.updateError"));
        },
      },
    );
  }

  return (
    <Box sx={{ maxWidth: 800 }}>
      <PageHeader
        title={t("attendance.policy.editTitle")}
        subtitle={policy.name}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("attendance.policy.title"), to: "/attendance/policies" },
          { label: `#${policy.id}` },
          { label: t("attendance.policy.editTitle") },
        ]}
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("attendance.policy.generalSection")}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t("attendance.policy.nameLabel")}
                  fullWidth
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="workStartHour"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={t("attendance.policy.workStartHour")}
                      type="time"
                      fullWidth
                      slotProps={{ inputLabel: { shrink: true } }}
                      error={!!errors.workStartHour}
                      helperText={errors.workStartHour?.message}
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="workEndHour"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={t("attendance.policy.workEndHour")}
                      type="time"
                      fullWidth
                      slotProps={{ inputLabel: { shrink: true } }}
                      error={!!errors.workEndHour}
                      helperText={errors.workEndHour?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>

            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={field.value ?? true}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  }
                  label={t("attendance.policy.active")}
                />
              )}
            />
          </Box>
        </SectionCard>

        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("attendance.policy.attendancePenaltiesSection")}
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="gracePeriodMinutes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.gracePeriodMinutesLabel")}
                    type="number"
                    fullWidth
                    inputProps={{ min: 0 }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.gracePeriodMinutes}
                    helperText={errors.gracePeriodMinutes?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="maxLateMinutes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.maxLateMinutesLabel")}
                    type="number"
                    fullWidth
                    inputProps={{ min: 0 }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.maxLateMinutes}
                    helperText={errors.maxLateMinutes?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="deductPerLateMinute"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.deductPerLateMinuteLabel")}
                    type="number"
                    fullWidth
                    inputProps={{ min: 0, step: 0.1 }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.deductPerLateMinute}
                    helperText={errors.deductPerLateMinute?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="maxEarlyLeaveMinutes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.maxEarlyLeaveMinutesLabel")}
                    type="number"
                    fullWidth
                    inputProps={{ min: 0 }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.maxEarlyLeaveMinutes}
                    helperText={errors.maxEarlyLeaveMinutes?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="deductPerEarlyLeaveMinute"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t(
                      "attendance.policy.deductPerEarlyLeaveMinuteLabel",
                    )}
                    type="number"
                    fullWidth
                    inputProps={{ min: 0, step: 0.1 }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.deductPerEarlyLeaveMinute}
                    helperText={errors.deductPerEarlyLeaveMinute?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="maxAbsentDays"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.maxAbsentDaysLabel")}
                    type="number"
                    fullWidth
                    inputProps={{ min: 0 }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.maxAbsentDays}
                    helperText={errors.maxAbsentDays?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="absentPenaltyPoints"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.absentPenaltyPointsLabel")}
                    type="number"
                    fullWidth
                    inputProps={{ min: 0, step: 0.1 }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.absentPenaltyPoints}
                    helperText={errors.absentPenaltyPoints?.message}
                  />
                )}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("attendance.policy.overtimeSection")}
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="overtimeRate"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.overtimeRateLabel")}
                    type="number"
                    fullWidth
                    inputProps={{ min: 0, step: 0.1 }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.overtimeRate}
                    helperText={errors.overtimeRate?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="weekendOvertimeRate"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.weekendOvertimeRateLabel")}
                    type="number"
                    fullWidth
                    inputProps={{ min: 0, step: 0.1 }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.weekendOvertimeRate}
                    helperText={errors.weekendOvertimeRate?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="holidayOvertimeRate"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.holidayOvertimeRateLabel")}
                    type="number"
                    fullWidth
                    inputProps={{ min: 0, step: 0.1 }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.holidayOvertimeRate}
                    helperText={errors.holidayOvertimeRate?.message}
                  />
                )}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => void navigate("/attendance/policies")}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || updateMutation.isPending}
            startIcon={
              isSubmitting || updateMutation.isPending ? (
                <CircularProgress size={16} color="inherit" />
              ) : undefined
            }
          >
            {t("common.save")}
          </Button>
        </Box>
      </form>
    </Box>
  );
}
