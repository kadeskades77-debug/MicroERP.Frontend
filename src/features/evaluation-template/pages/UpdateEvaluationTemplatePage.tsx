import { useEffect, useMemo, useState } from "react";
import Add from "@mui/icons-material/Add";
import Delete from "@mui/icons-material/Delete";
import { Box, Button, CircularProgress, IconButton, TextField, Typography } from "@mui/material";
import { useForm, Controller, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";
import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, FormError, PageError, PageHeader, PageLoading, PageShell, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEvaluationTemplate } from "../hooks/useEvaluationTemplate";
import { useUpdateEvaluationTemplate } from "../hooks/useUpdateEvaluationTemplate";
import { updateEvaluationTemplateSchema, type UpdateEvaluationTemplateFormData } from "../schemas/evaluationTemplateSchemas";

export function UpdateEvaluationTemplatePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const templateId = Number(id);
  const canUpdate = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.update);
  const { data: templateData, isLoading, isError, error } = useEvaluationTemplate(templateId);
  const updateMutation = useUpdateEvaluationTemplate();
  const [serverError, setServerError] = useState("");
  const template = templateData?.data;
  const schema = useMemo(() => updateEvaluationTemplateSchema(t), [t]);
  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<UpdateEvaluationTemplateFormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "", criteria: [] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "criteria" });
  const criteria = useWatch({ control, name: "criteria" });
  const totalWeight = criteria?.reduce((sum, c) => sum + (c.weight || 0), 0) ?? 0;

  useEffect(() => {
    if (template) {
      reset({
        name: template.name, description: template.description ?? "",
        criteria: template.criteria.map((c) => ({ id: c.id, name: c.name, description: c.description ?? "", maxScore: c.maxScore, weight: c.weight, sortOrder: c.sortOrder })),
      });
    }
  }, [template, reset]);

  if (!canUpdate) {
    return (
      <PageShell width="narrow">
        <PageHeader title={t("evaluationTemplate.editTitle")} breadcrumbs={[{ label: t("common.home"), to: "/dashboard" }, { label: t("evaluationTemplate.title"), to: "/evaluation-templates" }, { label: t("evaluationTemplate.editTitle") }]} />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  if (isLoading) return <PageLoading />;
  if (isError || !template) return <PageError message={error?.message ?? t("evaluationTemplate.loadError")} />;

  function onSubmit(data: UpdateEvaluationTemplateFormData) {
    setServerError("");
    updateMutation.mutate({
      id: templateId, dto: {
        name: data.name, description: data.description || undefined,
        criteria: data.criteria?.map((c, i) => ({ id: c.id ?? 0, name: c.name, description: c.description || undefined, maxScore: c.maxScore, weight: c.weight, sortOrder: i })),
      },
    }, {
      onSuccess: (result) => {
        if (result.success) { showSuccess(t("evaluationTemplate.updateSuccess")); void navigate("/evaluation-templates"); }
        else { const msg = result.message || t("evaluationTemplate.updateError"); setServerError(msg); showError(msg); }
      },
      onError: () => { const msg = t("evaluationTemplate.updateError"); setServerError(msg); showError(msg); },
    });
  }

  return (
    <PageShell width="narrow">
      <PageHeader title={t("evaluationTemplate.editTitle")} subtitle={t("evaluationTemplate.editSubtitle")}
        breadcrumbs={[{ label: t("common.home"), to: "/dashboard" }, { label: t("evaluationTemplate.title"), to: "/evaluation-templates" }, { label: t("evaluationTemplate.editTitle") }]} />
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
          <Button type="submit" variant="contained" disabled={isSubmitting || updateMutation.isPending}
            startIcon={isSubmitting || updateMutation.isPending ? <CircularProgress size={16} color="inherit" /> : undefined}>{t("common.save")}</Button>
        </Box>
      </form>
    </PageShell>
  );
}
