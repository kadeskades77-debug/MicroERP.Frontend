import { useEffect, useMemo, useState } from "react";

import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Grid,
  TextField,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  AccessDenied,
  FormError,
  PageError,
  PageHeader,
  PageLoading,
  PageShell,
  SectionCard,
} from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { useOvertimePolicy } from "../hooks/useOvertimePolicy";
import { useUpdateOvertimePolicy } from "../hooks/useUpdateOvertimePolicy";
import {
  updateOvertimePolicySchema,
  type UpdateOvertimePolicyFormData,
} from "../schemas/overtimePolicySchemas";

export function UpdateOvertimePolicyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const policyId = Number(id);

  const { data, isLoading, isError, error } = useOvertimePolicy(policyId);
  const updateMutation = useUpdateOvertimePolicy();
  const [serverError, setServerError] = useState("");

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.overtimePolicy.update,
  );

  const policy = data?.data;

  const schema = useMemo(() => updateOvertimePolicySchema(t), [t]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdateOvertimePolicyFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      normalMultiplier: 1,
      weekendMultiplier: 1,
      minimumWeekendHolidayWorkMinutes: 60,
      holidayMultiplier: 1,
      workingHoursPerDay: 8,
      maxHoursPerDay: 12,
      minimumNormalOvertimeMinutes: 30,
      requireApproval: false,
      isDefault: false,
      isActive: true,
    },
  });

  useEffect(() => {
    if (policy) {
      reset({
        name: policy.name,
        normalMultiplier: policy.normalMultiplier,
        weekendMultiplier: policy.weekendMultiplier,
        minimumWeekendHolidayWorkMinutes:
          policy.minimumWeekendHolidayWorkMinutes,
        holidayMultiplier: policy.holidayMultiplier,
        workingHoursPerDay: policy.workingHoursPerDay,
        maxHoursPerDay: policy.maxHoursPerDay,
        minimumNormalOvertimeMinutes: policy.minimumNormalOvertimeMinutes,
        requireApproval: policy.requireApproval,
        isDefault: policy.isDefault,
        isActive: policy.isActive,
      });
    }
  }, [policy, reset]);

  if (!canUpdate) {
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("overtimePolicy.editTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("overtimePolicy.title"), to: "/overtime-policies" },
            { label: t("overtimePolicy.editTitle") },
          ]}
        />
        <SectionCard>
          <AccessDenied />
        </SectionCard>
      </PageShell>
    );
  }

  if (isLoading) return <PageLoading />;

  if (isError || !policy) {
    return (
      <PageError
        message={getApiErrorMessage(error, t("overtimePolicy.loadError"))}
        action={
          <Button
            variant="contained"
            onClick={() => void navigate("/overtime-policies")}
          >
            {t("overtimePolicy.back")}
          </Button>
        }
      />
    );
  }

  function onSubmit(data: UpdateOvertimePolicyFormData) {
    setServerError("");
    updateMutation.mutate(
      {
        id: policyId,
        dto: {
          name: data.name ?? undefined,
          normalMultiplier: data.normalMultiplier ?? undefined,
          weekendMultiplier: data.weekendMultiplier ?? undefined,
          minimumWeekendHolidayWorkMinutes:
            data.minimumWeekendHolidayWorkMinutes ?? undefined,
          holidayMultiplier: data.holidayMultiplier ?? undefined,
          workingHoursPerDay: data.workingHoursPerDay ?? undefined,
          maxHoursPerDay: data.maxHoursPerDay ?? undefined,
          minimumNormalOvertimeMinutes:
            data.minimumNormalOvertimeMinutes ?? undefined,
          requireApproval: data.requireApproval ?? undefined,
          isDefault: data.isDefault ?? undefined,
          isActive: data.isActive ?? undefined,
        },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("overtimePolicy.updateSuccess"));
            void navigate(`/overtime-policies/${policyId}`);
          } else {
            const message = result.message || t("overtimePolicy.updateError");
            setServerError(message);
            showError(message);
          }
        },
        onError: (mutationError) => {
          const message = getApiErrorMessage(
            mutationError,
            t("overtimePolicy.updateError"),
          );
          setServerError(message);
          showError(message);
        },
      },
    );
  }

  return (
    <PageShell width="narrow">
      <PageHeader
        title={t("overtimePolicy.editTitle")}
        subtitle={policy.name}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("overtimePolicy.title"), to: "/overtime-policies" },
          { label: `#${policy.id}` },
          { label: t("overtimePolicy.editTitle") },
        ]}
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        {serverError && <FormError message={serverError} />}

        <SectionCard title={t("overtimePolicy.details")} sx={{ mb: 3 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t("overtimePolicy.name")}
                  fullWidth
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />
            <FormControlLabel
              control={
                <Controller
                  name="requireApproval"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      checked={field.value ?? false}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  )}
                />
              }
              label={t("overtimePolicy.requireApproval")}
            />
            <FormControlLabel
              control={
                <Controller
                  name="isDefault"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      checked={field.value ?? false}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  )}
                />
              }
              label={t("overtimePolicy.isDefault")}
            />
            <FormControlLabel
              control={
                <Controller
                  name="isActive"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      checked={field.value ?? true}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  )}
                />
              }
              label={t("overtimePolicy.isActive")}
            />
          </Box>
        </SectionCard>

        <SectionCard
          title={t("overtimePolicy.multipliersSection")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="normalMultiplier"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("overtimePolicy.normalMultiplier")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, step: "any" } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.normalMultiplier}
                    helperText={errors.normalMultiplier?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="weekendMultiplier"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("overtimePolicy.weekendMultiplier")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, step: "any" } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.weekendMultiplier}
                    helperText={errors.weekendMultiplier?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="holidayMultiplier"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("overtimePolicy.holidayMultiplier")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, step: "any" } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.holidayMultiplier}
                    helperText={errors.holidayMultiplier?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="minimumWeekendHolidayWorkMinutes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("overtimePolicy.minimumWeekendHolidayWorkMinutes")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, step: 1 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.minimumWeekendHolidayWorkMinutes}
                    helperText={errors.minimumWeekendHolidayWorkMinutes?.message}
                  />
                )}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <SectionCard title={t("overtimePolicy.hoursSection")} sx={{ mb: 3 }}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="workingHoursPerDay"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("overtimePolicy.workingHoursPerDay")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, step: "any" } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.workingHoursPerDay}
                    helperText={errors.workingHoursPerDay?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="maxHoursPerDay"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("overtimePolicy.maxHoursPerDay")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, step: "any" } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.maxHoursPerDay}
                    helperText={errors.maxHoursPerDay?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="minimumNormalOvertimeMinutes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("overtimePolicy.minimumNormalOvertimeMinutes")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, step: 1 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.minimumNormalOvertimeMinutes}
                    helperText={errors.minimumNormalOvertimeMinutes?.message}
                  />
                )}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => void navigate(`/overtime-policies/${policyId}`)}
            sx={{ color: "text.secondary" }}
          >
            {t("overtimePolicy.cancel")}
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
            {t("overtimePolicy.save")}
          </Button>
        </Box>
      </form>
    </PageShell>
  );
}
