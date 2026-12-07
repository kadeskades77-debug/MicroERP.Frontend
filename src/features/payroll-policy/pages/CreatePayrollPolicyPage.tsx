import { useMemo, useState } from "react";

import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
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
import { useCreatePayrollPolicy } from "../hooks/useCreatePayrollPolicy";
import {
  createPayrollPolicySchema,
  type CreatePayrollPolicyFormData,
} from "../schemas/payrollPolicySchemas";
import {
  PARTIAL_ATTENDANCE_CALCULATION_TYPE_OPTIONS,
  PartialAttendanceCalculationType,
} from "../types/payrollPolicy.types";

export function CreatePayrollPolicyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.payrollPolicy.create,
  );

  const createMutation = useCreatePayrollPolicy();
  const [serverError, setServerError] = useState("");

  const schema = useMemo(() => createPayrollPolicySchema(t), [t]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreatePayrollPolicyFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      workingDays: 5,
      workingMinutesPerDay: 480,
      monthlyFreeMinutes: 0,
      absentDeductionFactor: 1,
      enablePartialAttendanceDeduction: false,
      partialAttendanceCalculationType:
        PartialAttendanceCalculationType.ByDay,
      partialAttendanceWithPermissionPercentage: 0,
      partialAttendanceWithoutPermissionPercentage: 0,
      partialAttendanceWithPermissionDeductionFactor: 1,
      partialAttendanceWithoutPermissionDeductionFactor: 1,
      isDefault: false,
    },
  });

  if (!canCreate) {
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("payrollPolicy.createTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payrollPolicy.title"), to: "/payroll-policies" },
            { label: t("payrollPolicy.createTitle") },
          ]}
        />
        <SectionCard>
          <AccessDenied />
        </SectionCard>
      </PageShell>
    );
  }

  function onSubmit(data: CreatePayrollPolicyFormData) {
    setServerError("");

    createMutation.mutate(
      {
        name: data.name,
        workingDays: data.workingDays,
        workingMinutesPerDay: data.workingMinutesPerDay,
        monthlyFreeMinutes: data.monthlyFreeMinutes,
        absentDeductionFactor: data.absentDeductionFactor,
        enablePartialAttendanceDeduction: data.enablePartialAttendanceDeduction,
        partialAttendanceCalculationType: data.partialAttendanceCalculationType,
        partialAttendanceWithPermissionPercentage:
          data.partialAttendanceWithPermissionPercentage,
        partialAttendanceWithoutPermissionPercentage:
          data.partialAttendanceWithoutPermissionPercentage,
        partialAttendanceWithPermissionDeductionFactor:
          data.partialAttendanceWithPermissionDeductionFactor,
        partialAttendanceWithoutPermissionDeductionFactor:
          data.partialAttendanceWithoutPermissionDeductionFactor,
        isDefault: data.isDefault,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("payrollPolicy.createSuccess"));
            void navigate("/payroll-policies");
          } else {
            const message = result.message || t("payrollPolicy.createError");
            setServerError(message);
            showError(message);
          }
        },
        onError: (mutationError) => {
          const message = getApiErrorMessage(
            mutationError,
            t("payrollPolicy.createError"),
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
        title={t("payrollPolicy.createTitle")}
        subtitle={t("payrollPolicy.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payrollPolicy.title"), to: "/payroll-policies" },
          { label: t("payrollPolicy.createTitle") },
        ]}
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        {serverError && <FormError message={serverError} />}

        <SectionCard title={t("payrollPolicy.details")} sx={{ mb: 3 }}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12 }}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("payrollPolicy.name")}
                    fullWidth
                    slotProps={{ htmlInput: { maxLength: 100 } }}
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="workingDays"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("payrollPolicy.workingDays")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 1 } }}
                    value={Number.isNaN(field.value) ? "" : field.value}
                    onChange={(event) =>
                      field.onChange(
                        event.target.value === ""
                          ? Number.NaN
                          : Number(event.target.value),
                      )
                    }
                    error={!!errors.workingDays}
                    helperText={errors.workingDays?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="workingMinutesPerDay"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("payrollPolicy.workingMinutesPerDay")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 1 } }}
                    value={Number.isNaN(field.value) ? "" : field.value}
                    onChange={(event) =>
                      field.onChange(
                        event.target.value === ""
                          ? Number.NaN
                          : Number(event.target.value),
                      )
                    }
                    error={!!errors.workingMinutesPerDay}
                    helperText={errors.workingMinutesPerDay?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="monthlyFreeMinutes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("payrollPolicy.monthlyFreeMinutes")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0 } }}
                    value={Number.isNaN(field.value) ? "" : field.value}
                    onChange={(event) =>
                      field.onChange(
                        event.target.value === ""
                          ? Number.NaN
                          : Number(event.target.value),
                      )
                    }
                    error={!!errors.monthlyFreeMinutes}
                    helperText={errors.monthlyFreeMinutes?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="absentDeductionFactor"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("payrollPolicy.absentDeductionFactor")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, step: "any" } }}
                    value={Number.isNaN(field.value) ? "" : field.value}
                    onChange={(event) =>
                      field.onChange(
                        event.target.value === ""
                          ? Number.NaN
                          : Number(event.target.value),
                      )
                    }
                    error={!!errors.absentDeductionFactor}
                    helperText={errors.absentDeductionFactor?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name="isDefault"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value}
                        onChange={(event) =>
                          field.onChange(event.target.checked)
                        }
                      />
                    }
                    label={t("payrollPolicy.isDefault")}
                  />
                )}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <SectionCard title={t("payrollPolicy.partialAttendanceSection")} sx={{ mb: 3 }}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12 }}>
              <Controller
                name="enablePartialAttendanceDeduction"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value}
                        onChange={(event) =>
                          field.onChange(event.target.checked)
                        }
                      />
                    }
                    label={t("payrollPolicy.enablePartialAttendanceDeduction")}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="partialAttendanceCalculationType"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.partialAttendanceCalculationType}>
                    <InputLabel>
                      {t("payrollPolicy.partialAttendanceCalculationType")}
                    </InputLabel>
                    <Select
                      {...field}
                      label={t("payrollPolicy.partialAttendanceCalculationType")}
                      value={field.value}
                      onChange={(event) =>
                        field.onChange(Number(event.target.value))
                      }
                    >
                      {PARTIAL_ATTENDANCE_CALCULATION_TYPE_OPTIONS.map(
                        (option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {t(option.labelKey)}
                          </MenuItem>
                        ),
                      )}
                    </Select>
                    {errors.partialAttendanceCalculationType && (
                      <FormHelperText>
                        {errors.partialAttendanceCalculationType.message}
                      </FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="partialAttendanceWithPermissionPercentage"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t(
                      "payrollPolicy.partialAttendanceWithPermissionPercentage",
                    )}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, step: "any" } }}
                    value={Number.isNaN(field.value) ? "" : field.value}
                    onChange={(event) =>
                      field.onChange(
                        event.target.value === ""
                          ? Number.NaN
                          : Number(event.target.value),
                      )
                    }
                    error={!!errors.partialAttendanceWithPermissionPercentage}
                    helperText={
                      errors.partialAttendanceWithPermissionPercentage?.message
                    }
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="partialAttendanceWithoutPermissionPercentage"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t(
                      "payrollPolicy.partialAttendanceWithoutPermissionPercentage",
                    )}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, step: "any" } }}
                    value={Number.isNaN(field.value) ? "" : field.value}
                    onChange={(event) =>
                      field.onChange(
                        event.target.value === ""
                          ? Number.NaN
                          : Number(event.target.value),
                      )
                    }
                    error={!!errors.partialAttendanceWithoutPermissionPercentage}
                    helperText={
                      errors.partialAttendanceWithoutPermissionPercentage
                        ?.message
                    }
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="partialAttendanceWithPermissionDeductionFactor"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t(
                      "payrollPolicy.partialAttendanceWithPermissionDeductionFactor",
                    )}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, step: "any" } }}
                    value={Number.isNaN(field.value) ? "" : field.value}
                    onChange={(event) =>
                      field.onChange(
                        event.target.value === ""
                          ? Number.NaN
                          : Number(event.target.value),
                      )
                    }
                    error={!!errors.partialAttendanceWithPermissionDeductionFactor}
                    helperText={
                      errors.partialAttendanceWithPermissionDeductionFactor
                        ?.message
                    }
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="partialAttendanceWithoutPermissionDeductionFactor"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t(
                      "payrollPolicy.partialAttendanceWithoutPermissionDeductionFactor",
                    )}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0, step: "any" } }}
                    value={Number.isNaN(field.value) ? "" : field.value}
                    onChange={(event) =>
                      field.onChange(
                        event.target.value === ""
                          ? Number.NaN
                          : Number(event.target.value),
                      )
                    }
                    error={
                      !!errors.partialAttendanceWithoutPermissionDeductionFactor
                    }
                    helperText={
                      errors.partialAttendanceWithoutPermissionDeductionFactor
                        ?.message
                    }
                  />
                )}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => void navigate("/payroll-policies")}
            sx={{ color: "text.secondary" }}
          >
            {t("payrollPolicy.cancel")}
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
            {t("payrollPolicy.save")}
          </Button>
        </Box>
      </form>
    </PageShell>
  );
}
