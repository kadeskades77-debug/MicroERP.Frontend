import { useMemo, useState } from "react";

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
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  AccessDenied,
  FormError,
  PageHeader,
  PageShell,
  SectionCard,
} from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { useCreateOvertimePolicy } from "../hooks/useCreateOvertimePolicy";
import {
  createOvertimePolicySchema,
  type CreateOvertimePolicyFormData,
} from "../schemas/overtimePolicySchemas";

export function CreateOvertimePolicyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.overtimePolicy.create,
  );

  const createMutation = useCreateOvertimePolicy();
  const [serverError, setServerError] = useState("");

  const schema = useMemo(() => createOvertimePolicySchema(t), [t]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateOvertimePolicyFormData>({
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
    },
  });

  if (!canCreate) {
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("overtimePolicy.createTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("overtimePolicy.title"), to: "/overtime-policies" },
            { label: t("overtimePolicy.createTitle") },
          ]}
        />
        <SectionCard>
          <AccessDenied />
        </SectionCard>
      </PageShell>
    );
  }

  function onSubmit(data: CreateOvertimePolicyFormData) {
    setServerError("");
    createMutation.mutate(data, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("overtimePolicy.createSuccess"));
          void navigate("/overtime-policies");
        } else {
          const message = result.message || t("overtimePolicy.createError");
          setServerError(message);
          showError(message);
        }
      },
      onError: (mutationError) => {
        const message = getApiErrorMessage(
          mutationError,
          t("overtimePolicy.createError"),
        );
        setServerError(message);
        showError(message);
      },
    });
  }

  return (
    <PageShell width="narrow">
      <PageHeader
        title={t("overtimePolicy.createTitle")}
        subtitle={t("overtimePolicy.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("overtimePolicy.title"), to: "/overtime-policies" },
          { label: t("overtimePolicy.createTitle") },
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
                      checked={field.value}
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
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  )}
                />
              }
              label={t("overtimePolicy.isDefault")}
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
            onClick={() => void navigate("/overtime-policies")}
            sx={{ color: "text.secondary" }}
          >
            {t("overtimePolicy.cancel")}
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
            {t("overtimePolicy.save")}
          </Button>
        </Box>
      </form>
    </PageShell>
  );
}
