import { useMemo, useState } from "react";
import Add from "@mui/icons-material/Add";
import Delete from "@mui/icons-material/Delete";
import { Box, Button, CircularProgress, IconButton, TextField, Typography } from "@mui/material";
import { useForm, Controller, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, FormError, PageHeader, PageShell, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useCreateEvaluationTemplate } from "../hooks/useCreateEvaluationTemplate";
import { createEvaluationTemplateSchema, type CreateEvaluationTemplateFormData } from "../schemas/evaluationTemplateSchemas";

export function CreateEvaluationTemplatePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const canCreate = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.create);
  const createMutation = useCreateEvaluationTemplate();
  const [serverError, setServerError] = useState("");
  const schema = useMemo(() => createEvaluationTemplateSchema(t), [t]);
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<CreateEvaluationTemplateFormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "", criteria: [{ name: "", description: "", maxScore: 100, weight: 0, sortOrder: 0 }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "criteria" });
  const criteria = useWatch({ control, name: "criteria" });
  const totalWeight = criteria.reduce((sum, c) => sum + (c.weight || 0), 0);

  if (!canCreate) {
    return (
      <PageShell width="narrow">
        <PageHeader title={t("evaluationTemplate.createTitle")} breadcrumbs={[{ label: t("common.home"), to: "/dashboard" }, { label: t("evaluationTemplate.title"), to: "/evaluation-templates" }, { label: t("evaluationTemplate.createTitle") }]} />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  function onSubmit(data: CreateEvaluationTemplateFormData) {
    setServerError("");
    createMutation.mutate({
      name: data.name, description: data.description || undefined,
      criteria: data.criteria.map((c, i) => ({ name: c.name, description: c.description || undefined, maxScore: c.maxScore, weight: c.weight, sortOrder: i })),
    }, {
      onSuccess: (result) => {
        if (result.success) { showSuccess(t("evaluationTemplate.createSuccess")); void navigate("/evaluation-templates"); }
        else { const msg = result.message || t("evaluationTemplate.createError"); setServerError(msg); showError(msg); }
      },
      onError: () => { const msg = t("evaluationTemplate.createError"); setServerError(msg); showError(msg); },
    });
  }

  return (
    <PageShell width="narrow">
      <PageHeader title={t("evaluationTemplate.createTitle")} subtitle={t("evaluationTemplate.createSubtitle")}
        breadcrumbs={[{ label: t("common.home"), to: "/dashboard" }, { label: t("evaluationTemplate.title"), to: "/evaluation-templates" }, { label: t("evaluationTemplate.createTitle") }]} />
      <form onSubmit={handleSubmit(onSubmit)}>
        {serverError && <FormError message={serverError} />}
        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>{t("evaluationTemplate.templateDetails")}</Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Controller name="name" control={control} render={({ field, fieldState }) => (
              <TextField {...field} label={t("evaluationTemplate.name")} fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />
            )} />
            <Controller name="description" control={control} render={({ field, fieldState }) => (
              <TextField {...field} label={t("evaluationTemplate.description")} multiline rows={2} fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />
            )} />
          </Box>
        </SectionCard>
        <SectionCard sx={{ mb: 3 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{t("evaluationTemplate.criteria")}</Typography>
            <Typography variant="body2" sx={{ color: Math.abs(totalWeight - 100) < 0.01 ? "success.main" : "error.main", fontWeight: 600 }}>
              {t("evaluationTemplate.totalWeight")}: {totalWeight.toFixed(1)}%
            </Typography>
          </Box>
          {errors.criteria?.message && <Typography variant="body2" color="error" role="alert" sx={{ mb: 2 }}>{errors.criteria.message}</Typography>}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {fields.map((field, index) => (
              <Box key={field.id} sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2, display: "flex", flexDirection: "column", gap: 2 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: "text.secondary" }}>{t("evaluationTemplate.criterion")} {index + 1}</Typography>
                  {fields.length > 1 && <IconButton size="small" aria-label={t("common.remove")} onClick={() => remove(index)} sx={{ color: "error.main" }}><Delete fontSize="small" /></IconButton>}
                </Box>
                <Controller name={`criteria.${index}.name`} control={control} render={({ field: f, fieldState }) => (
                  <TextField {...f} label={t("evaluationTemplate.criterionName")} fullWidth size="small" error={!!fieldState.error} helperText={fieldState.error?.message} />
                )} />
                <Controller name={`criteria.${index}.description`} control={control} render={({ field: f }) => (
                  <TextField {...f} label={t("evaluationTemplate.criterionDescription")} fullWidth size="small" />
                )} />
                <Box sx={{ display: "flex", gap: 2 }}>
                  <Controller name={`criteria.${index}.maxScore`} control={control} render={({ field: f, fieldState }) => (
                    <TextField {...f} label={t("evaluationTemplate.maxScore")} type="number" size="small" sx={{ flex: 1 }} onChange={(e) => f.onChange(Number(e.target.value))} error={!!fieldState.error} helperText={fieldState.error?.message} />
                  )} />
                  <Controller name={`criteria.${index}.weight`} control={control} render={({ field: f, fieldState }) => (
                    <TextField {...f} label={`${t("evaluationTemplate.weight")} (%)`} type="number" size="small" sx={{ flex: 1 }} onChange={(e) => f.onChange(Number(e.target.value))} error={!!fieldState.error} helperText={fieldState.error?.message} />
                  )} />
                </Box>
              </Box>
            ))}
          </Box>
          <Button startIcon={<Add />} onClick={() => append({ name: "", description: "", maxScore: 100, weight: 0, sortOrder: fields.length })} sx={{ mt: 2 }}>
            {t("evaluationTemplate.addCriterion")}
          </Button>
        </SectionCard>
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button variant="outlined" onClick={() => void navigate("/evaluation-templates")} sx={{ color: "text.secondary" }}>{t("common.cancel")}</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting || createMutation.isPending}
            startIcon={isSubmitting || createMutation.isPending ? <CircularProgress size={16} color="inherit" /> : undefined}>{t("common.save")}</Button>
        </Box>
      </form>
    </PageShell>
  );
}
