import { useEffect, useMemo } from "react";

import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Grid,
  MenuItem,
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
import { LEAVE_TYPE_KEYS } from "../constants/leaveConstants";
import {
  useLeavePolicy,
  useUpdateLeavePolicy,
} from "../hooks/useLeavePolicies";
import {
  updateLeavePolicySchema,
  type UpdateLeavePolicyFormData,
} from "../schemas/leavePolicySchemas";
import { LeaveType } from "../types/leave.types";

const LEAVE_TYPE_OPTIONS = Object.entries(LEAVE_TYPE_KEYS)
  .filter(([value]) => Number(value) !== LeaveType.Unknown)
  .map(([value, key]) => ({
    value: Number(value),
    key,
  }));

export function UpdateLeavePolicyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const policyId = Number(id);

  const { data, isLoading, isError, error } = useLeavePolicy(policyId);
  const updateMutation = useUpdateLeavePolicy();

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.leavePolicy.update,
  );

  const policy = data?.data ?? data;

  const schema = useMemo(() => updateLeavePolicySchema(t), [t]);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<UpdateLeavePolicyFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      leaveType: LeaveType.Annual,
      daysPerMonth: 0,
      maxDaysPerYear: 0,
      allowNegativeBalance: false,
      maxNegativeDays: 0,
      requiresBalance: true,
      isActive: true,
    },
  });

  const allowNegativeBalance = watch("allowNegativeBalance");

  useEffect(() => {
    if (policy && "id" in policy) {
      reset({
        leaveType: policy.leaveType,
        daysPerMonth: policy.daysPerMonth,
        maxDaysPerYear: policy.maxDaysPerYear,
        allowNegativeBalance: policy.allowNegativeBalance,
        maxNegativeDays: policy.maxNegativeDays,
        requiresBalance: policy.requiresBalance,
        isActive: policy.isActive,
      });
    }
  }, [policy, reset]);

  if (!canUpdate) {
    return (
      <Box sx={{ maxWidth: 800 }}>
        <PageHeader
          title={t("leavePolicy.editTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leavePolicy.title"), to: "/leave-policies" },
            { label: t("leavePolicy.editTitle") },
          ]}
        />
        <SectionCard sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="body1" color="text.secondary">
            {t("leavePolicy.noPermissionToUpdate")}
          </Typography>
        </SectionCard>
      </Box>
    );
  }

  if (isLoading) return <PageLoading />;
  if (isError || !policy || !("id" in policy))
    return (
      <PageError message={error?.message ?? t("leavePolicy.loadError")} />
    );

  function onSubmit(data: UpdateLeavePolicyFormData) {
    updateMutation.mutate(
      {
        id: policyId,
        request: {
          leaveType: data.leaveType,
          daysPerMonth: data.daysPerMonth,
          maxDaysPerYear: data.maxDaysPerYear,
          allowNegativeBalance: data.allowNegativeBalance,
          maxNegativeDays: data.allowNegativeBalance ? data.maxNegativeDays : 0,
          requiresBalance: data.requiresBalance,
          isActive: data.isActive,
        },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("leavePolicy.updateSuccess"));
            void navigate("/leave-policies");
          } else {
            showError(result.message || t("leavePolicy.updateError"));
          }
        },
        onError: () => {
          showError(t("leavePolicy.updateError"));
        },
      },
    );
  }

  return (
    <Box sx={{ maxWidth: 800 }}>
      <PageHeader
        title={t("leavePolicy.editTitle")}
        subtitle={policy.leaveTypeName || String(policy.leaveType)}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("leavePolicy.title"), to: "/leave-policies" },
          { label: `#${policy.id}` },
          { label: t("leavePolicy.editTitle") },
        ]}
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("leavePolicy.generalSection")}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Controller
              name="leaveType"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label={t("leavePolicy.leaveTypeLabel")}
                  fullWidth
                  error={!!errors.leaveType}
                  helperText={errors.leaveType?.message}
                >
                  {LEAVE_TYPE_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {t(option.key)}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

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
                  label={t("leavePolicy.active")}
                />
              )}
            />
          </Box>
        </SectionCard>

        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("leavePolicy.entitlementSection")}
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="daysPerMonth"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("leavePolicy.daysPerMonthLabel")}
                    type="number"
                    fullWidth
                    inputProps={{ min: 0 }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.daysPerMonth}
                    helperText={errors.daysPerMonth?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="maxDaysPerYear"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("leavePolicy.maxDaysPerYearLabel")}
                    type="number"
                    fullWidth
                    inputProps={{ min: 0 }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.maxDaysPerYear}
                    helperText={errors.maxDaysPerYear?.message}
                  />
                )}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("leavePolicy.balanceSection")}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Controller
              name="allowNegativeBalance"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={field.value ?? false}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  }
                  label={t("leavePolicy.allowNegativeBalanceLabel")}
                />
              )}
            />

            {allowNegativeBalance && (
              <Controller
                name="maxNegativeDays"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("leavePolicy.maxNegativeDaysLabel")}
                    type="number"
                    fullWidth
                    inputProps={{ min: 0 }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.maxNegativeDays}
                    helperText={errors.maxNegativeDays?.message}
                  />
                )}
              />
            )}

            <Controller
              name="requiresBalance"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={field.value ?? true}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  }
                  label={t("leavePolicy.requiresBalanceLabel")}
                />
              )}
            />
          </Box>
        </SectionCard>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => void navigate("/leave-policies")}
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
