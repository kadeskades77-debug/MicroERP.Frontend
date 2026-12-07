import { useMemo } from "react";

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
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, PageHeader, PageShell, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useCreateAttendancePolicy } from "../hooks/useAttendancePolicies";
import {
  createAttendancePolicySchema,
  type CreateAttendancePolicyFormData,
} from "../schemas/attendancePolicySchemas";

export function CreateAttendancePolicyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.attendance.create,
  );

  const createMutation = useCreateAttendancePolicy();

  const schema = useMemo(() => createAttendancePolicySchema(t), [t]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateAttendancePolicyFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      absentPenaltyPoints: 0,
      partialAttendancePenaltyPoints: 0,
      unpaidLeavePenaltyPoints: 0,
      monthlyAnnualLeaveLimit: 0,
      annualLeavePenaltyPoints: 0,
      monthlySickLeaveLimit: 0,
      sickLeavePenaltyPoints: 0,
      missingCheckInPenaltyPoints: 0,
      missingCheckOutPenaltyPoints: 0,
      lateGraceMinutes: 0,
      lateMinutesPerPenaltyPoint: 1,
      lostTimeGraceMinutes: 0,
      lostMinutesPerPenaltyPoint: 1,
      monthlyEarlyLeaveLimit: 0,
      earlyLeavePenaltyPoints: 0,
      minimumWorkMinutes: 1,
      minimumPerformanceScore: 0,
      maximumPerformanceScore: 100,
      isDefault: false,
    },
  });

  if (!canCreate) {
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("attendance.policy.createTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("attendance.policy.title"), to: "/attendance/policies" },
            { label: t("attendance.policy.createTitle") },
          ]}
        />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  function onSubmit(data: CreateAttendancePolicyFormData) {
    createMutation.mutate(
      {
        name: data.name,
        absentPenaltyPoints: data.absentPenaltyPoints,
        partialAttendancePenaltyPoints: data.partialAttendancePenaltyPoints,
        unpaidLeavePenaltyPoints: data.unpaidLeavePenaltyPoints,
        monthlyAnnualLeaveLimit: data.monthlyAnnualLeaveLimit,
        annualLeavePenaltyPoints: data.annualLeavePenaltyPoints,
        monthlySickLeaveLimit: data.monthlySickLeaveLimit,
        sickLeavePenaltyPoints: data.sickLeavePenaltyPoints,
        missingCheckInPenaltyPoints: data.missingCheckInPenaltyPoints,
        missingCheckOutPenaltyPoints: data.missingCheckOutPenaltyPoints,
        lateGraceMinutes: data.lateGraceMinutes,
        lateMinutesPerPenaltyPoint: data.lateMinutesPerPenaltyPoint,
        lostTimeGraceMinutes: data.lostTimeGraceMinutes,
        lostMinutesPerPenaltyPoint: data.lostMinutesPerPenaltyPoint,
        monthlyEarlyLeaveLimit: data.monthlyEarlyLeaveLimit,
        earlyLeavePenaltyPoints: data.earlyLeavePenaltyPoints,
        minimumWorkMinutes: data.minimumWorkMinutes,
        minimumPerformanceScore: data.minimumPerformanceScore,
        maximumPerformanceScore: data.maximumPerformanceScore,
        isDefault: data.isDefault,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("attendance.policy.createSuccess"));
            void navigate("/attendance/policies");
          } else {
            showError(result.message || t("attendance.policy.createError"));
          }
        },
        onError: () => {
          showError(t("attendance.policy.createError"));
        },
      },
    );
  }

  return (
    <PageShell width="narrow">
      <PageHeader
        title={t("attendance.policy.createTitle")}
        subtitle={t("attendance.policy.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("attendance.policy.title"), to: "/attendance/policies" },
          { label: t("attendance.policy.createTitle") },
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
                  placeholder={t("attendance.policy.namePlaceholder")}
                  fullWidth
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            <Controller
              name="isDefault"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={field.value ?? false}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  }
                  label={t("attendance.policy.isDefaultLabel")}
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
                name="absentPenaltyPoints"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.absentPenaltyPointsLabel")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.absentPenaltyPoints}
                    helperText={errors.absentPenaltyPoints?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="partialAttendancePenaltyPoints"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t(
                      "attendance.policy.partialAttendancePenaltyPointsLabel",
                    )}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.partialAttendancePenaltyPoints}
                    helperText={errors.partialAttendancePenaltyPoints?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="missingCheckInPenaltyPoints"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t(
                      "attendance.policy.missingCheckInPenaltyPointsLabel",
                    )}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.missingCheckInPenaltyPoints}
                    helperText={errors.missingCheckInPenaltyPoints?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="missingCheckOutPenaltyPoints"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t(
                      "attendance.policy.missingCheckOutPenaltyPointsLabel",
                    )}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.missingCheckOutPenaltyPoints}
                    helperText={errors.missingCheckOutPenaltyPoints?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="lateGraceMinutes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.lateGraceMinutesLabel")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.lateGraceMinutes}
                    helperText={errors.lateGraceMinutes?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="lateMinutesPerPenaltyPoint"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t(
                      "attendance.policy.lateMinutesPerPenaltyPointLabel",
                    )}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 1 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.lateMinutesPerPenaltyPoint}
                    helperText={errors.lateMinutesPerPenaltyPoint?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="lostTimeGraceMinutes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.lostTimeGraceMinutesLabel")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.lostTimeGraceMinutes}
                    helperText={errors.lostTimeGraceMinutes?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="lostMinutesPerPenaltyPoint"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t(
                      "attendance.policy.lostMinutesPerPenaltyPointLabel",
                    )}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 1 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.lostMinutesPerPenaltyPoint}
                    helperText={errors.lostMinutesPerPenaltyPoint?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="monthlyEarlyLeaveLimit"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.monthlyEarlyLeaveLimitLabel")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.monthlyEarlyLeaveLimit}
                    helperText={errors.monthlyEarlyLeaveLimit?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="earlyLeavePenaltyPoints"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t(
                      "attendance.policy.earlyLeavePenaltyPointsLabel",
                    )}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.earlyLeavePenaltyPoints}
                    helperText={errors.earlyLeavePenaltyPoints?.message}
                  />
                )}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("attendance.policy.leaveWorkSection")}
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="monthlyAnnualLeaveLimit"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.monthlyAnnualLeaveLimitLabel")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.monthlyAnnualLeaveLimit}
                    helperText={errors.monthlyAnnualLeaveLimit?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="annualLeavePenaltyPoints"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t(
                      "attendance.policy.annualLeavePenaltyPointsLabel",
                    )}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.annualLeavePenaltyPoints}
                    helperText={errors.annualLeavePenaltyPoints?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="monthlySickLeaveLimit"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.monthlySickLeaveLimitLabel")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.monthlySickLeaveLimit}
                    helperText={errors.monthlySickLeaveLimit?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="sickLeavePenaltyPoints"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.sickLeavePenaltyPointsLabel")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.sickLeavePenaltyPoints}
                    helperText={errors.sickLeavePenaltyPoints?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="unpaidLeavePenaltyPoints"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t(
                      "attendance.policy.unpaidLeavePenaltyPointsLabel",
                    )}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, step: "any" } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.unpaidLeavePenaltyPoints}
                    helperText={errors.unpaidLeavePenaltyPoints?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="minimumWorkMinutes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("attendance.policy.minimumWorkMinutesLabel")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 1 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.minimumWorkMinutes}
                    helperText={errors.minimumWorkMinutes?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="minimumPerformanceScore"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t(
                      "attendance.policy.minimumPerformanceScoreLabel",
                    )}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, max: 100 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.minimumPerformanceScore}
                    helperText={errors.minimumPerformanceScore?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="maximumPerformanceScore"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t(
                      "attendance.policy.maximumPerformanceScoreLabel",
                    )}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, max: 100 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.maximumPerformanceScore}
                    helperText={errors.maximumPerformanceScore?.message}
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
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || createMutation.isPending}
            startIcon={
              isSubmitting || createMutation.isPending ? (
                <CircularProgress size={16} color="inherit" />
              ) : undefined
            }
          >
            {t("common.save")}
          </Button>
        </Box>
      </form>
    </PageShell>
  );
}
