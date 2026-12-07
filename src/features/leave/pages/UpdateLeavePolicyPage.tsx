import { useEffect, useMemo, useState } from "react";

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
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, FormError, PageError, PageHeader, PageShell, PageLoading, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { LEAVE_TYPE_OPTIONS } from "../constants/leaveConstants";
import { isLeavePolicyNotFound, isValidPolicyId } from "../api/leavePolicyApi";
import { RecalculateBalancesDialog } from "../components/RecalculateBalancesDialog";
import {
  useLeavePolicy,
  useUpdateLeavePolicy,
} from "../hooks/useLeavePolicies";
import {
  updateLeavePolicySchema,
  type UpdateLeavePolicyFormData,
} from "../schemas/leavePolicySchemas";
import { LeaveType } from "../types/leave.types";
import type { LeavePolicyDto, UpdateLeavePolicyDto } from "../types/leavePolicy.types";
import { getLeavePolicyErrorMessage } from "../utils/leavePolicyError";
import { getLeaveTypeLabel } from "../utils/leaveUtils";

function buildUpdatePayload(
  data: UpdateLeavePolicyFormData,
  policy: LeavePolicyDto,
): UpdateLeavePolicyDto {
  const isActive = data.isActive;

  switch (policy.leaveType) {
    case LeaveType.Annual:
    case LeaveType.Sick:
      return {
        daysPerMonth: data.daysPerMonth ?? 0,
        allowNegativeBalance: data.allowNegativeBalance,
        maxNegativeDays: data.allowNegativeBalance
          ? (data.maxNegativeDays ?? 0)
          : 0,
        isActive,
      };
    case LeaveType.Emergency:
      return {
        maximumDaysPerYear: data.maximumDaysPerYear ?? 0,
        isActive,
      };
    case LeaveType.Unpaid:
      return { isActive };
    default:
      return {
        maximumDaysPerRequest: data.maximumDaysPerRequest ?? 0,
        isActive,
      };
  }
}

export function UpdateLeavePolicyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const policyId = Number(id);

  const [recalcOpen, setRecalcOpen] = useState(false);

  const { data, isLoading, isError, error } = useLeavePolicy(policyId);
  const updateMutation = useUpdateLeavePolicy();
  const [serverError, setServerError] = useState("");

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.leavePolicy.update,
  );

  const policy = data?.data;

  const invalidId = !isValidPolicyId(policyId);
  const notFoundError = isError && isLeavePolicyNotFound(error);

  const schema = useMemo(
    () => updateLeavePolicySchema(t, policy?.leaveType ?? LeaveType.Unknown),
    [t, policy?.leaveType],
  );

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<UpdateLeavePolicyFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      daysPerMonth: 0,
      maximumDaysPerYear: 0,
      maximumDaysPerRequest: 0,
      allowNegativeBalance: false,
      maxNegativeDays: 0,
      isActive: true,
    },
  });

  const allowNegativeBalance = useWatch({
    control,
    name: "allowNegativeBalance",
  });
  const daysPerMonth = useWatch({ control, name: "daysPerMonth" });

  const derivedMaxDaysPerYear =
    typeof daysPerMonth === "number" && Number.isFinite(daysPerMonth)
      ? Math.round(daysPerMonth * 12)
      : "";

  useEffect(() => {
    if (policy) {
      reset({
        daysPerMonth: policy.daysPerMonth,
        maximumDaysPerYear: policy.maximumDaysPerYear,
        maximumDaysPerRequest: policy.maximumDaysPerRequest,
        allowNegativeBalance: policy.allowNegativeBalance,
        maxNegativeDays: policy.maxNegativeDays,
        isActive: policy.isActive,
      });
    }
  }, [policy, reset]);

  if (!canUpdate) {
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("leavePolicy.editTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leavePolicy.title"), to: "/leave-policies" },
            { label: t("leavePolicy.editTitle") },
          ]}
        />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  if (invalidId) {
    return (
      <PageError
        message={t("leavePolicy.invalidId")}
        action={
          <Button
            variant="contained"
            onClick={() => void navigate("/leave-policies")}
          >
            {t("common.back")}
          </Button>
        }
      />
    );
  }

  if (isLoading) return <PageLoading />;

  if (notFoundError) {
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("leavePolicy.editTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leavePolicy.title"), to: "/leave-policies" },
            { label: t("leavePolicy.editTitle") },
          ]}
        />
        <PageError
          message={t("leavePolicy.notFound")}
          action={
            <Button
              variant="contained"
              onClick={() => void navigate("/leave-policies")}
            >
              {t("common.back")}
            </Button>
          }
        />
      </PageShell>
    );
  }

  if (isError || !policy)
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("leavePolicy.editTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leavePolicy.title"), to: "/leave-policies" },
            { label: t("leavePolicy.editTitle") },
          ]}
        />
        <PageError
          message={getLeavePolicyErrorMessage(
            error,
            "leavePolicy.loadDetailError",
            t,
          )}
          action={
            <Button
              variant="contained"
              onClick={() => void navigate("/leave-policies")}
            >
              {t("common.back")}
            </Button>
          }
        />
      </PageShell>
    );

  const isAnnualOrSick =
    policy.leaveType === LeaveType.Annual ||
    policy.leaveType === LeaveType.Sick;
  const isEmergency = policy.leaveType === LeaveType.Emergency;
  const isUnpaid = policy.leaveType === LeaveType.Unpaid;
  const isSpecial = !isAnnualOrSick && !isEmergency && !isUnpaid;

  const loadedPolicy = policy;

  function handleAllowNegativeBalanceChange(checked: boolean) {
    setValue("allowNegativeBalance", checked, { shouldValidate: true });
    if (!checked) {
      setValue("maxNegativeDays", 0, { shouldValidate: true });
    }
  }

  function onSubmit(data: UpdateLeavePolicyFormData) {
    setServerError("");

    updateMutation.mutate(
      {
        id: policyId,
        request: buildUpdatePayload(data, loadedPolicy),
      },
      {
        onSuccess: (result) => {
          if (!result.data) {
            setServerError(t("leavePolicy.errorUnexpected"));
            return;
          }

          showSuccess(t("leavePolicy.updateSuccess"));

          // OD-5 / OD-18: the recalculation choice is offered
          // only for balance policies while active, and only
          // after an explicit user decision - never auto-run.
          const updated = result.data;
          if (
            updated?.requiresBalance &&
            updated.isActive
          ) {
            setRecalcOpen(true);
          } else {
            void navigate("/leave-policies");
          }
        },
        onError: (mutationError) => {
          setServerError(
            getLeavePolicyErrorMessage(
              mutationError,
              "leavePolicy.updateError",
              t,
            ),
          );
        },
      },
    );
  }

  return (
    <PageShell width="narrow">
      <PageHeader
        title={t("leavePolicy.editTitle")}
        subtitle={getLeaveTypeLabel(policy.leaveTypeId, t)}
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
            <TextField
              select
              label={t("leavePolicy.leaveTypeLabel")}
              fullWidth
              disabled
              value={policy.leaveType}
            >
              {LEAVE_TYPE_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </MenuItem>
              ))}
            </TextField>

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

        {isAnnualOrSick && (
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
                      slotProps={{ htmlInput: { min: 0, step: "any" } }}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      error={!!errors.daysPerMonth}
                      helperText={errors.daysPerMonth?.message}
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label={t("leavePolicy.maxDaysPerYearLabel")}
                  type="number"
                  fullWidth
                  disabled
                  value={derivedMaxDaysPerYear}
                  slotProps={{ htmlInput: { min: 0 } }}
                  helperText={t("leavePolicy.maximumDaysPerAutoCalculated")}
                />
              </Grid>
            </Grid>
          </SectionCard>
        )}

        {isEmergency && (
          <SectionCard sx={{ mb: 3 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
              {t("leavePolicy.entitlementSection")}
            </Typography>

            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="maximumDaysPerYear"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={t("leavePolicy.maxDaysPerYearLabel")}
                      type="number"
                      fullWidth
                      slotProps={{ htmlInput: { min: 0, step: 1 } }}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      error={!!errors.maximumDaysPerYear}
                      helperText={errors.maximumDaysPerYear?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>
          </SectionCard>
        )}

        {isSpecial && (
          <SectionCard sx={{ mb: 3 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
              {t("leavePolicy.entitlementSection")}
            </Typography>

            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="maximumDaysPerRequest"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={t("leavePolicy.maximumDaysPerRequestLabel")}
                      type="number"
                      fullWidth
                      slotProps={{ htmlInput: { min: 0, step: 1 } }}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      error={!!errors.maximumDaysPerRequest}
                      helperText={errors.maximumDaysPerRequest?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>
          </SectionCard>
        )}

        {isAnnualOrSick && (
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
                        onChange={(e) =>
                          handleAllowNegativeBalanceChange(e.target.checked)
                        }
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
                      slotProps={{ htmlInput: { min: 0, step: 1 } }}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      error={!!errors.maxNegativeDays}
                      helperText={errors.maxNegativeDays?.message}
                    />
                  )}
                />
              )}
            </Box>
          </SectionCard>
        )}

        {serverError && <FormError message={serverError} />}

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => void navigate("/leave-policies")}
            sx={{ color: "text.secondary" }}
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

      <RecalculateBalancesDialog
        open={recalcOpen}
        policyId={policyId}
        onClose={() => {
          setRecalcOpen(false);
          void navigate("/leave-policies");
        }}
      />
    </PageShell>
  );
}
