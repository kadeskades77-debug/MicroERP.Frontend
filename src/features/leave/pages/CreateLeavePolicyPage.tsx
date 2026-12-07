import { useMemo, useState } from "react";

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
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, FormError, PageHeader, PageShell, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { LEAVE_TYPE_OPTIONS } from "../constants/leaveConstants";
import { useCreateLeavePolicy } from "../hooks/useLeavePolicies";
import {
  createLeavePolicySchema,
  type CreateLeavePolicyFormData,
} from "../schemas/leavePolicySchemas";
import { LeaveType } from "../types/leave.types";
import type { CreateLeavePolicyDto } from "../types/leavePolicy.types";
import { getLeavePolicyErrorMessage } from "../utils/leavePolicyError";

function buildCreatePayload(
  data: CreateLeavePolicyFormData,
): CreateLeavePolicyDto {
  const leaveType = data.leaveType as LeaveType;

  switch (leaveType) {
    case LeaveType.Annual:
    case LeaveType.Sick:
      return {
        leaveType,
        daysPerMonth: data.daysPerMonth ?? 0,
        allowNegativeBalance: data.allowNegativeBalance,
        maxNegativeDays: data.allowNegativeBalance
          ? (data.maxNegativeDays ?? 0)
          : 0,
      };
    case LeaveType.Emergency:
      return {
        leaveType,
        maximumDaysPerYear: data.maximumDaysPerYear ?? 0,
      };
    case LeaveType.Unpaid:
      return { leaveType };
    default:
      return {
        leaveType,
        maximumDaysPerRequest: data.maximumDaysPerRequest ?? 0,
      };
  }
}

export function CreateLeavePolicyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.leavePolicy.create,
  );

  const createMutation = useCreateLeavePolicy();
  const [serverError, setServerError] = useState("");

  const schema = useMemo(() => createLeavePolicySchema(t), [t]);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateLeavePolicyFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      leaveType: LeaveType.Annual,
      daysPerMonth: 0,
      maximumDaysPerYear: 0,
      maximumDaysPerRequest: 0,
      allowNegativeBalance: false,
      maxNegativeDays: 0,
    },
  });

  const allowNegativeBalance = useWatch({
    control,
    name: "allowNegativeBalance",
  });
  const selectedLeaveType = useWatch({ control, name: "leaveType" });
  const daysPerMonth = useWatch({ control, name: "daysPerMonth" });

  const isAnnualOrSick =
    selectedLeaveType === LeaveType.Annual ||
    selectedLeaveType === LeaveType.Sick;
  const isEmergency = selectedLeaveType === LeaveType.Emergency;
  const isUnpaid = selectedLeaveType === LeaveType.Unpaid;
  const isSpecial = !isAnnualOrSick && !isEmergency && !isUnpaid;

  const derivedMaxDaysPerYear =
    typeof daysPerMonth === "number" && Number.isFinite(daysPerMonth)
      ? Math.round(daysPerMonth * 12)
      : "";

  if (!canCreate) {
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("leavePolicy.createTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leavePolicy.title"), to: "/leave-policies" },
            { label: t("leavePolicy.createTitle") },
          ]}
        />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  function handleLeaveTypeChange(value: number) {
    setValue("leaveType", value, { shouldValidate: true });
    setValue("daysPerMonth", 0, { shouldValidate: true });
    setValue("maximumDaysPerYear", 0, { shouldValidate: true });
    setValue("maximumDaysPerRequest", 0, { shouldValidate: true });
    setValue("allowNegativeBalance", false, { shouldValidate: true });
    setValue("maxNegativeDays", 0, { shouldValidate: true });
  }

  function handleAllowNegativeBalanceChange(checked: boolean) {
    setValue("allowNegativeBalance", checked, { shouldValidate: true });
    if (!checked) {
      setValue("maxNegativeDays", 0, { shouldValidate: true });
    }
  }

  function onSubmit(data: CreateLeavePolicyFormData) {
    setServerError("");

    createMutation.mutate(buildCreatePayload(data), {
      onSuccess: (result) => {
        if (!result.data) {
          setServerError(t("leavePolicy.errorUnexpected"));
          return;
        }
        showSuccess(t("leavePolicy.createSuccess"));
        void navigate("/leave-policies");
      },
      onError: (error) => {
        setServerError(
          getLeavePolicyErrorMessage(error, "leavePolicy.createError", t),
        );
      },
    });
  }

  return (
    <PageShell width="narrow">
      <PageHeader
        title={t("leavePolicy.createTitle")}
        subtitle={t("leavePolicy.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("leavePolicy.title"), to: "/leave-policies" },
          { label: t("leavePolicy.createTitle") },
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
                  onChange={(event) => {
                    handleLeaveTypeChange(Number(event.target.value));
                  }}
                >
                  {LEAVE_TYPE_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {t(option.labelKey)}
                    </MenuItem>
                  ))}
                </TextField>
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
