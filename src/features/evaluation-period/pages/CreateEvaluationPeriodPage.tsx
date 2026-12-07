import { useMemo, useState } from "react";
import { Box, Button, CircularProgress, FormControl, FormHelperText, InputLabel, MenuItem, Select, TextField, Typography } from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, FormError, PageHeader, PageShell, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useCreateEvaluationPeriod } from "../hooks/useCreateEvaluationPeriod";
import { createEvaluationPeriodSchema, type CreateEvaluationPeriodFormData } from "../schemas/evaluationPeriodSchemas";
import { MONTH_OPTIONS, CURRENT_YEAR, YEAR_OPTIONS } from "../constants/evaluationPeriodConstants";

export function CreateEvaluationPeriodPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const canCreate = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.create);
  const createMutation = useCreateEvaluationPeriod();
  const [serverError, setServerError] = useState("");
  const schema = useMemo(() => createEvaluationPeriodSchema(t), [t]);
  const { control, handleSubmit, formState: { isSubmitting } } = useForm<CreateEvaluationPeriodFormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", year: CURRENT_YEAR, month: new Date().getMonth() + 1 },
  });

  if (!canCreate) {
    return (
      <PageShell width="narrow">
        <PageHeader title={t("evaluationPeriod.createTitle")} breadcrumbs={[{ label: t("common.home"), to: "/dashboard" }, { label: t("evaluationPeriod.title"), to: "/evaluation-periods" }, { label: t("evaluationPeriod.createTitle") }]} />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  function onSubmit(data: CreateEvaluationPeriodFormData) {
    setServerError("");
    createMutation.mutate({ name: data.name, year: data.year, month: data.month }, {
      onSuccess: (result) => {
        if (result.success) { showSuccess(t("evaluationPeriod.createSuccess")); void navigate("/evaluation-periods"); }
        else { const message = result.message || t("evaluationPeriod.createError"); setServerError(message); showError(message); }
      },
      onError: () => { const message = t("evaluationPeriod.createError"); setServerError(message); showError(message); },
    });
  }

  return (
    <PageShell width="narrow">
      <PageHeader title={t("evaluationPeriod.createTitle")} subtitle={t("evaluationPeriod.createSubtitle")}
        breadcrumbs={[{ label: t("common.home"), to: "/dashboard" }, { label: t("evaluationPeriod.title"), to: "/evaluation-periods" }, { label: t("evaluationPeriod.createTitle") }]} />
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
                <InputLabel id="create-evaluation-period-year-label">{t("evaluationPeriod.year")}</InputLabel>
                <Select {...field} id="create-evaluation-period-year" labelId="create-evaluation-period-year-label" label={t("evaluationPeriod.year")} value={field.value}>
                  {YEAR_OPTIONS.map((year) => <MenuItem key={year} value={year}>{year}</MenuItem>)}
                </Select>
                {fieldState.error && <FormHelperText>{fieldState.error.message}</FormHelperText>}
              </FormControl>
            )} />
            <Controller name="month" control={control} render={({ field, fieldState }) => (
              <FormControl fullWidth error={!!fieldState.error}>
                <InputLabel id="create-evaluation-period-month-label">{t("evaluationPeriod.month")}</InputLabel>
                <Select {...field} id="create-evaluation-period-month" labelId="create-evaluation-period-month-label" label={t("evaluationPeriod.month")} value={field.value}>
                  {MONTH_OPTIONS.map((opt) => <MenuItem key={opt.value} value={opt.value}>{t(opt.labelKey)}</MenuItem>)}
                </Select>
                {fieldState.error && <FormHelperText>{fieldState.error.message}</FormHelperText>}
              </FormControl>
            )} />
          </Box>
        </SectionCard>
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button variant="outlined" onClick={() => void navigate("/evaluation-periods")} sx={{ color: "text.secondary" }}>{t("common.cancel")}</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting || createMutation.isPending}
            startIcon={isSubmitting || createMutation.isPending ? <CircularProgress size={16} color="inherit" /> : undefined}>
            {t("common.save")}
          </Button>
        </Box>
      </form>
    </PageShell>
  );
}
