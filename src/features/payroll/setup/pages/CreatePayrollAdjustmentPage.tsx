import { zodResolver } from "@hookform/resolvers/zod";
import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import {
  hasPermission,
  permissions,
  useHasPermission,
} from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import {
  AccessDenied,
  FormError,
  PageHeader,
  PageShell,
  SectionCard,
} from "../../../../components";
import { useAuthStore } from "../../../auth/store/authStore";
import { useEmployeeLookup } from "../../../employee/hooks/useEmployeeLookup";
import { usePayrollPeriods } from "../../hooks/usePayrollPeriods";
import { PayrollPeriodStatus } from "../../types/payroll.types";
import { createPayrollAdjustment } from "../api/payrollAdjustmentApi";
import { useSalaryComponents } from "../hooks/useSalaryComponents";
import {
  createPayrollAdjustmentSchema,
  type CreatePayrollAdjustmentFormData,
} from "../schemas/payrollAdjustmentSchema";
import { AdjustmentType } from "../types/payrollAdjustment.types";

export function CreatePayrollAdjustmentPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.payroll.create,
  );
  const canViewEmployees = useHasPermission(permissions.employee.view);

  const {
    data: periods,
    isLoading: periodsLoading,
    isError: periodsError,
  } = usePayrollPeriods({ enabled: canCreate });
  const { data: components } = useSalaryComponents(canCreate);
  const {
    data: employeeLookup,
    isLoading: employeesLoading,
    isError: employeesError,
  } = useEmployeeLookup();

  const employees = employeeLookup?.data ?? [];

  const openPeriods = useMemo(
    () =>
      (periods?.data ?? []).filter(
        (period) => period.status === PayrollPeriodStatus.Open,
      ),
    [periods],
  );

  const schema = useMemo(() => createPayrollAdjustmentSchema(t), [t]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CreatePayrollAdjustmentFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      employeeId: 0,
      payrollPeriodId: 0,
      salaryComponentId: null,
      type: AdjustmentType.Bonus,
      title: "",
      notes: "",
      amount: 0,
    },
  });

  const watchType = useWatch({ control, name: "type" });
  const watchPayrollPeriodId = useWatch({
    control,
    name: "payrollPeriodId",
  });
  const watchSalaryComponentId = useWatch({
    control,
    name: "salaryComponentId",
  });

  const employeeHelperText =
    errors.employeeId?.message ??
    (employeesError
      ? t("adjustment.employeeLoadError")
      : !canViewEmployees
        ? t("common.noPermission")
        : !employeesLoading && employees.length === 0
          ? t("adjustment.noEmployees")
          : undefined);

  const employeeNoOptionsText = employeesError
    ? t("adjustment.employeeLoadError")
    : !canViewEmployees
      ? t("common.noPermission")
      : t("adjustment.noEmployees");

  async function onSubmit(data: CreatePayrollAdjustmentFormData) {
    setServerError("");
    setIsSubmitting(true);

    try {
      const result = await createPayrollAdjustment(data);
      if (result.success) {
        navigate("/payroll/adjustments");
      } else {
        setServerError(result.message);
      }
    } catch {
      setServerError(t("adjustment.createError"));
      showError(t("adjustment.createError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!canCreate) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("adjustment.createTitle")}
          subtitle={t("adjustment.createSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("adjustment.title"), to: "/payroll/adjustments" },
            { label: t("adjustment.createTitle") },
          ]}
        />
        <SectionCard>
          <AccessDenied action={<Button
              variant="contained"
              onClick={() => navigate("/payroll/adjustments")}
            >
              {t("common.back")}
            </Button>} />
        </SectionCard>
      </PageShell>
    );
  }

  return (
    <PageShell width="form">
      <PageHeader
        title={t("adjustment.createTitle")}
        subtitle={t("adjustment.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("adjustment.title"), to: "/payroll/adjustments" },
          { label: t("adjustment.createTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/payroll/adjustments")}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && <FormError message={serverError} />}

        <SectionCard
          title={t("adjustment.adjustmentInformation")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="employeeId"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    options={employees}
                    getOptionLabel={(option) => option.text}
                    isOptionEqualToValue={(option, value) =>
                      Number(option.value) === Number(value.value)
                    }
                    value={
                      employees.find(
                        (employee) => Number(employee.value) === field.value,
                      ) ?? null
                    }
                    onChange={(_event, newValue) => {
                      field.onChange(
                        newValue ? Number(newValue.value) : 0,
                      );
                    }}
                    loading={employeesLoading}
                    disabled={isSubmitting}
                    noOptionsText={employeeNoOptionsText}
                    loadingText={t("common.loading")}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={t("adjustment.employeeId")}
                        error={!!errors.employeeId}
                        helperText={employeeHelperText}
                        placeholder={t("common.search")}
                      />
                    )}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              {periodsLoading ? (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    minHeight: 56,
                  }}
                >
                  <CircularProgress size={20} />
                  <Typography variant="body2" color="text.secondary">
                    {t("common.loading")}
                  </Typography>
                </Box>
              ) : periodsError ? (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    minHeight: 56,
                    justifyContent: "center",
                  }}
                >
                  <Typography variant="body2" color="error" role="alert">
                    {t("adjustment.periodLoadError")}
                  </Typography>
                  {errors.payrollPeriodId && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                      {errors.payrollPeriodId.message}
                    </Typography>
                  )}
                </Box>
              ) : openPeriods.length === 0 ? (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    minHeight: 56,
                    justifyContent: "center",
                  }}
                >
                  <Typography variant="body2" color="text.secondary" role="status">
                    {t("adjustment.noOpenPeriods")}
                  </Typography>
                  {errors.payrollPeriodId && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                      {errors.payrollPeriodId.message}
                    </Typography>
                  )}
                </Box>
              ) : (
                <FormControl fullWidth error={!!errors.payrollPeriodId}>
                  <InputLabel>{t("adjustment.payrollPeriod")}</InputLabel>
                  <Select
                    value={watchPayrollPeriodId ?? ""}
                    label={t("adjustment.payrollPeriod")}
                    onChange={(e) =>
                      setValue("payrollPeriodId", Number(e.target.value))
                    }
                    disabled={isSubmitting}
                  >
                    {openPeriods.map((p) => (
                      <MenuItem key={p.id} value={p.id}>
                        {p.year}/{String(p.month).padStart(2, "0")}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.payrollPeriodId && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5, ms: 1.5 }}>
                      {errors.payrollPeriodId.message}
                    </Typography>
                  )}
                </FormControl>
              )}
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth error={!!errors.salaryComponentId}>
                <InputLabel shrink>
                  {t("adjustment.salaryComponentOptional")}
                </InputLabel>
                <Select
                  value={watchSalaryComponentId ?? ""}
                  label={t("adjustment.salaryComponentOptional")}
                  displayEmpty
                  onChange={(e) => {
                    const selected = e.target.value as string | number;
                    setValue(
                      "salaryComponentId",
                      selected === "" ? null : Number(selected),
                      { shouldValidate: true },
                    );
                  }}
                  disabled={isSubmitting}
                >
                  <MenuItem value="">
                    <em>{t("adjustment.salaryComponentNone")}</em>
                  </MenuItem>
                  {components?.data?.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.code} — {c.nameEn}
                    </MenuItem>
                  ))}
                </Select>
                {errors.salaryComponentId && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ms: 1.5 }}>
                    {errors.salaryComponentId.message}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth error={!!errors.type}>
                <InputLabel>{t("adjustment.type")}</InputLabel>
                <Select
                  value={watchType}
                  label={t("adjustment.type")}
                  onChange={(e) => setValue("type", e.target.value)}
                  disabled={isSubmitting}
                >
                  <MenuItem value={AdjustmentType.Bonus}>
                    {t("adjustment.typeBonus")}
                  </MenuItem>
                  <MenuItem value={AdjustmentType.Deduction}>
                    {t("adjustment.typeDeduction")}
                  </MenuItem>
                </Select>
                {errors.type && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ms: 1.5 }}>
                    {errors.type.message}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("adjustment.title")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.title}
                helperText={errors.title?.message}
                {...register("title")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("adjustment.amount")}
                type="number"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.amount}
                helperText={errors.amount?.message}
                {...register("amount", { valueAsNumber: true })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("adjustment.notes")}
                fullWidth
                multiline
                rows={3}
                disabled={isSubmitting}
                {...register("notes")}
              />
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
            onClick={() => navigate("/payroll/adjustments")}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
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
    </PageShell>
  );
}
