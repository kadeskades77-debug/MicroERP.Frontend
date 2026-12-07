import { useEffect, useMemo, useState } from "react";
import { Box, Button, CircularProgress, FormControl, FormHelperText, InputLabel, MenuItem, Select, TextField, Typography } from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";
import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, FormError, PageError, PageHeader, PageLoading, PageShell, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEvaluationPeriod } from "../hooks/useEvaluationPeriod";
import { useUpdateEvaluationPeriod } from "../hooks/useUpdateEvaluationPeriod";
import { updateEvaluationPeriodSchema, type UpdateEvaluationPeriodFormData } from "../schemas/evaluationPeriodSchemas";
import { EvaluationPeriodStatus } from "../types/evaluationPeriod.types";
import { MONTH_OPTIONS, CURRENT_YEAR, YEAR_OPTIONS } from "../constants/evaluationPeriodConstants";

export function UpdateEvaluationPeriodPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const periodId = Number(id);
  const canUpdate = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.update);
  const { data: periodData, isLoading, isError, error } = useEvaluationPeriod(periodId);
  const updateMutation = useUpdateEvaluationPeriod();
  const [serverError, setServerError] = useState("");
  const period = periodData?.data;
  const schema = useMemo(() => updateEvaluationPeriodSchema(t), [t]);
  const { control, handleSubmit, reset, formState: { isSubmitting } } = useForm<UpdateEvaluationPeriodFormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", year: CURRENT_YEAR, month: 1 },
  });

  useEffect(() => {
    if (period) {
      const [yearStr, monthStr] = period.startDate.split("T")[0].split("-");
      reset({
        name: period.name,
        year: Number(yearStr) || CURRENT_YEAR,
        month: Number(monthStr) || 1,
      });
    }
  }, [period, reset]);

  if (!canUpdate) {
    return (
      <PageShell width="narrow">
        <PageHeader title={t("evaluationPeriod.editTitle")} breadcrumbs={[{ label: t("common.home"), to: "/dashboard" }, { label: t("evaluationPeriod.title"), to: "/evaluation-periods" }, { label: t("evaluationPeriod.editTitle") }]} />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  if (isLoading) return <PageLoading />;
  if (isError || !period) return <PageError message={error?.message ?? t("evaluationPeriod.loadError")} />;

  if (period.status !== EvaluationPeriodStatus.Draft) {
    return (
      <PageShell width="narrow">
        <PageHeader title={t("evaluationPeriod.editTitle")} breadcrumbs={[{ label: t("common.home"), to: "/dashboard" }, { label: t("evaluationPeriod.title"), to: "/evaluation-periods" }, { label: t("evaluationPeriod.editTitle") }]} />
        <SectionCard sx={{ p: 4, textAlign: "center" }}><Typography variant="body1" color="text.secondary">{t("evaluationPeriod.editDisabled")}</Typography></SectionCard>
      </PageShell>
    );
  }

  function onSubmit(data: UpdateEvaluationPeriodFormData) {
    setServerError("");
    updateMutation.mutate({ id: periodId, data: { name: data.name, year: data.year, month: data.month } }, {
      onSuccess: (result) => {
        if (result.success) { showSuccess(t("evaluationPeriod.updateSuccess")); void navigate("/evaluation-periods"); }
        else { const message = result.message || t("evaluationPeriod.updateError"); setServerError(message); showError(message); }
      },
      onError: () => { const message = t("evaluationPeriod.updateError"); setServerError(message); showError(message); },
    });
  }

  return (
    <PageShell width="narrow">
      <PageHeader title={t("evaluationPeriod.editTitle")} subtitle={t("evaluationPeriod.editSubtitle")}
        breadcrumbs={[{ label: t("common.home"), to: "/dashboard" }, { label: t("evaluationPeriod.title"), to: "/evaluation-periods" }, { label: t("evaluationPeriod.editTitle") }]} />
      <form onSubmit={handleSubmit(onSubmit)}>
        {serverError && <FormError message={serverError} />}
        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>{t("evaluationPeriod.periodDetails")}</Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Controller name="name" control={control} render={({ field, fieldState }) => (
              <TextField {...field} label={t("evaluationPeriod.name")} fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />
            )} />
            <Controller name="year" control={control} render={({ field, fieldState }) => (
              <FormControl fullWidth error={!!fieldState.error}>
                <InputLabel id="update-evaluation-period-year-label">{t("evaluationPeriod.year")}</InputLabel>
                <Select {...field} id="update-evaluation-period-year" labelId="update-evaluation-period-year-label" label={t("evaluationPeriod.year")} value={field.value}>
                  {YEAR_OPTIONS.map((year) => <MenuItem key={year} value={year}>{year}</MenuItem>)}
                </Select>
                {fieldState.error && <FormHelperText>{fieldState.error.message}</FormHelperText>}
              </FormControl>
            )} />
            <Controller name="month" control={control} render={({ field, fieldState }) => (
              <FormControl fullWidth error={!!fieldState.error}>
                <InputLabel id="update-evaluation-period-month-label">{t("evaluationPeriod.month")}</InputLabel>
                <Select {...field} id="update-evaluation-period-month" labelId="update-evaluation-period-month-label" label={t("evaluationPeriod.month")} value={field.value}>
                  {MONTH_OPTIONS.map((opt) => <MenuItem key={opt.value} value={opt.value}>{t(opt.labelKey)}</MenuItem>)}
                </Select>
                {fieldState.error && <FormHelperText>{fieldState.error.message}</FormHelperText>}
              </FormControl>
            )} />
          </Box>
        </SectionCard>
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button variant="outlined" onClick={() => void navigate("/evaluation-periods")} sx={{ color: "text.secondary" }}>{t("common.cancel")}</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting || updateMutation.isPending}
            startIcon={isSubmitting || updateMutation.isPending ? <CircularProgress size={16} color="inherit" /> : undefined}>
            {t("common.save")}
          </Button>
        </Box>
      </form>
    </PageShell>
  );
}
