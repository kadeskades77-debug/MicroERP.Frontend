import { useEffect, useMemo } from "react";

import {
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, PageHeader, PageShell, SectionCard, TableRegion } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { useEvaluationPeriods } from "../../evaluation-period/hooks/useEvaluationPeriods";
import { EvaluationPeriodStatus } from "../../evaluation-period/types/evaluationPeriod.types";
import { useEvaluationTemplate } from "../../evaluation-template/hooks/useEvaluationTemplate";
import { useEvaluationTemplates } from "../../evaluation-template/hooks/useEvaluationTemplates";
import { EvaluationCriterionSource } from "../../evaluation-template/types/evaluationTemplate.types";
import { useCreateEmployeeEvaluation } from "../hooks/useCreateEmployeeEvaluation";
import {
  createEmployeeEvaluationSchema,
  type CreateEmployeeEvaluationFormData,
} from "../schemas/employeeEvaluationSchemas";

export function CreateEmployeeEvaluationPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.create,
  );

  const createMutation = useCreateEmployeeEvaluation();
  const { data: employeeLookup } = useEmployeeLookup();
  const { data: periodsData } = useEvaluationPeriods();
  const { data: templatesData } = useEvaluationTemplates();

  const employees = employeeLookup?.data ?? [];
  const periods = (periodsData?.data ?? []).filter(
    (period) => period.status === EvaluationPeriodStatus.Open,
  );
  const templates = (templatesData?.data ?? []).filter((tpl) => tpl.isActive);

  const schema = useMemo(() => createEmployeeEvaluationSchema(t), [t]);

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateEmployeeEvaluationFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      employeeId: 0,
      periodId: 0,
      templateId: 0,
      items: [],
    },
  });

  const selectedTemplateId = useWatch({ control, name: "templateId" });
  const items = useWatch({ control, name: "items" });
  const { data: templateData } = useEvaluationTemplate(selectedTemplateId);
  const selectedTemplate = templateData?.data;

  const criteriaMap = useMemo(
    () => new Map((selectedTemplate?.criteria ?? []).map((c) => [c.id, c])),
    [selectedTemplate],
  );

  useEffect(() => {
    if (selectedTemplate && selectedTemplate.criteria.length > 0) {
      const existingItems = getValues("items");

      const newItems = selectedTemplate.criteria
        .filter((c) => c.source === EvaluationCriterionSource.Manual)
        .map((c) => {
          const existing = existingItems.find((i) => i.criterionId === c.id);
          return {
            criterionId: c.id,
            score: existing?.score ?? 0,
            notes: existing?.notes ?? "",
          };
        });

      setValue("items", newItems, { shouldValidate: true });
    }
  }, [selectedTemplate, setValue, getValues]);

  if (!canCreate) {
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("evaluation.createTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("evaluation.title"), to: "/employee-evaluations" },
            { label: t("evaluation.createTitle") },
          ]}
        />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  function onSubmit(data: CreateEmployeeEvaluationFormData) {
    createMutation.mutate(
      {
        employeeId: data.employeeId,
        periodId: data.periodId,
        templateId: data.templateId,
        items: data.items
          .filter(
            (item) =>
              criteriaMap.get(item.criterionId)?.source ===
              EvaluationCriterionSource.Manual,
          )
          .map((item) => ({
            criterionId: item.criterionId,
            score: item.score,
            notes: item.notes || undefined,
          })),
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("evaluation.createSuccess"));
            void navigate("/employee-evaluations");
          } else {
            showError(result.message || t("evaluation.createError"));
          }
        },
        onError: () => showError(t("evaluation.createError")),
      },
    );
  }

  return (
    <PageShell width="narrow">
      <PageHeader
        title={t("evaluation.createTitle")}
        subtitle={t("evaluation.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("evaluation.title"), to: "/employee-evaluations" },
          { label: t("evaluation.createTitle") },
        ]}
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("evaluation.detailTitle")}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Controller
              name="employeeId"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.employeeId}>
                  <InputLabel>{t("evaluation.employee")}</InputLabel>
                  <Select
                    {...field}
                    label={t("evaluation.employee")}
                    value={field.value || ""}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  >
                    <MenuItem value={0}>{t("evaluation.employee")}</MenuItem>
                    {employees.map((emp) => (
                      <MenuItem key={emp.value} value={Number(emp.value)}>
                        {emp.text}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.employeeId && (
                    <FormHelperText>{errors.employeeId.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />

            <Controller
              name="periodId"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.periodId}>
                  <InputLabel>{t("evaluation.period")}</InputLabel>
                  <Select
                    {...field}
                    label={t("evaluation.period")}
                    value={field.value || ""}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  >
                    <MenuItem value={0}>{t("evaluation.selectPeriod")}</MenuItem>
                    {periods.map((p) => (
                      <MenuItem key={p.id} value={p.id}>
                        {p.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.periodId && (
                    <FormHelperText>{errors.periodId.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />

            <Controller
              name="templateId"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.templateId}>
                  <InputLabel>{t("evaluation.template")}</InputLabel>
                  <Select
                    {...field}
                    label={t("evaluation.template")}
                    value={field.value || ""}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  >
                    <MenuItem value={0}>{t("evaluation.template")}</MenuItem>
                    {templates.map((tpl) => (
                      <MenuItem key={tpl.id} value={tpl.id}>
                        {tpl.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.templateId && (
                    <FormHelperText>{errors.templateId.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />
          </Box>
        </SectionCard>

        {selectedTemplate && selectedTemplate.criteria.length > 0 && (
          <SectionCard sx={{ mb: 3 }} title={t("evaluation.items")}>
            <TableRegion label={t("evaluation.items")}>
              <Table size="small" aria-label={t("evaluation.items")}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("evaluation.criterion")}</TableCell>
                    <TableCell align="right">{t("evaluation.maxScore")}</TableCell>
                    <TableCell align="right">{t("evaluation.weight")}</TableCell>
                    <TableCell align="right" sx={{ minWidth: 120 }}>
                      {t("evaluation.score")}
                    </TableCell>
                    <TableCell sx={{ minWidth: 200 }}>
                      {t("evaluation.notes")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selectedTemplate.criteria.map((criterion) => {
                    const isManual =
                      criterion.source === EvaluationCriterionSource.Manual;
                    const itemIndex = items.findIndex(
                      (i) => i.criterionId === criterion.id,
                    );
                    return (
                      <TableRow key={criterion.id}>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {criterion.name}
                          </Typography>
                          {criterion.description && (
                            <Typography variant="caption" sx={{ color: "text.secondary" }}>
                              {criterion.description}
                            </Typography>
                          )}
                          <Box sx={{ mt: 0.5 }}>
                            <Chip
                              size="small"
                              label={
                                isManual
                                  ? t("evaluation.criterion")
                                  : t("evaluation.autoCalculated")
                              }
                              color={isManual ? "default" : "info"}
                              variant="outlined"
                              sx={{ fontSize: "0.7rem", height: 20 }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                            {criterion.maxScore}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                            {criterion.weight}%
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          {isManual && itemIndex >= 0 ? (
                            <Controller
                              name={`items.${itemIndex}.score`}
                              control={control}
                              render={({ field }) => (
                                <TextField
                                  {...field}
                                  type="number"
                                  size="small"
                                  value={field.value ?? 0}
                                  onChange={(e) => field.onChange(Number(e.target.value))}
                                  slotProps={{
                                    htmlInput: {
                                      min: 0,
                                      max: criterion.maxScore,
                                      step: 0.5,
                                    },
                                  }}
                                  sx={{ width: 100 }}
                                />
                              )}
                            />
                          ) : (
                            <Typography
                              variant="body2"
                              sx={{ color: "text.secondary", fontVariantNumeric: "tabular-nums" }}
                            >
                              —
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          {isManual && itemIndex >= 0 ? (
                            <Controller
                              name={`items.${itemIndex}.notes`}
                              control={control}
                              render={({ field }) => (
                                <TextField
                                  {...field}
                                  size="small"
                                  value={field.value ?? ""}
                                  placeholder={t("evaluation.notes")}
                                  sx={{ width: "100%" }}
                                />
                              )}
                            />
                          ) : (
                            <Typography variant="body2" sx={{ color: "text.secondary" }}>
                              —
                            </Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableRegion>
            {errors.items && (
              <FormHelperText error sx={{ ms: 3 }}>
                {errors.items.message}
              </FormHelperText>
            )}
          </SectionCard>
        )}

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => void navigate("/employee-evaluations")}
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
