import { useEffect, useMemo, useState } from "react";

import SaveIcon from "@mui/icons-material/Save";
import SendIcon from "@mui/icons-material/Send";
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Divider,
  FormControl,
  FormHelperText,
  Grid,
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
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, ConfirmDialog, EmptyState, LoadingSkeleton, PageError, PageHeader, PageShell, StatusBadge, TableRegion } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useSelfEvaluationPeriods } from "../../evaluation-period/hooks/useEvaluationPeriods";
import { EVALUATION_PERIOD_STATUS_KEYS } from "../../evaluation-period/constants/evaluationPeriodConstants";
import {
  EvaluationPeriodStatus,
  type EvaluationPeriodDto,
} from "../../evaluation-period/types/evaluationPeriod.types";
import {
  EvaluationCriterionSource,
  type EvaluationCriterionDto,
} from "../../evaluation-template/types/evaluationTemplate.types";
import { useEvaluationTemplate } from "../../evaluation-template/hooks/useEvaluationTemplate";
import { useEvaluationTemplates } from "../../evaluation-template/hooks/useEvaluationTemplates";
import { EmployeeEvaluationStatus } from "../types/employeeEvaluation.types";
import { STATUS_KEYS } from "../utils/employeeEvaluationUtils";
import { createSelfEvaluationSchema } from "../schemas/employeeEvaluationSchemas";
import type { CreateSelfEvaluationFormData } from "../schemas/employeeEvaluationSchemas";
import { useSelfEvaluation } from "../hooks/useSelfEvaluation";
import { useCreateSelfEvaluation } from "../hooks/useCreateSelfEvaluation";
import { useUpdateSelfEvaluation } from "../hooks/useUpdateSelfEvaluation";
import { useSubmitSelfEvaluation } from "../hooks/useSubmitSelfEvaluation";

function getStatusVariant(
  status: number,
): "default" | "info" | "success" | "warning" | "danger" {
  switch (status) {
    case EmployeeEvaluationStatus.Submitted:
      return "info";
    case EmployeeEvaluationStatus.Approved:
      return "success";
    case EmployeeEvaluationStatus.Rejected:
      return "danger";
    case EmployeeEvaluationStatus.InProgress:
      return "warning";
    default:
      return "default";
  }
}

function getStatusLabelKey(status: number): string {
  return STATUS_KEYS[status] ?? "evaluation.draft";
}

function isEditable(status: number): boolean {
  return (
    status === EmployeeEvaluationStatus.Draft ||
    status === EmployeeEvaluationStatus.InProgress ||
    status === EmployeeEvaluationStatus.Rejected
  );
}

const SELF_EVAL_NOT_FOUND_MESSAGE =
  "Self-evaluation not found for the specified period.";

const UNSELECTED_PERIOD_ID = -1;

function pickDefaultPeriodId(periods: EvaluationPeriodDto[]): number {
  const openPeriod = periods.find(
    (period) => period.status === EvaluationPeriodStatus.Open,
  );
  return (openPeriod ?? periods[0])?.id ?? 0;
}

interface CriterionRowProps {
  criterion: EvaluationCriterionDto;
  index: number;
  control: ReturnType<typeof useForm<CreateSelfEvaluationFormData>>["control"];
  editable: boolean;
  maxScore: number;
  score: number;
  notes: string | null;
  t: (key: string) => string;
}

function CriterionRow({ criterion, index, control, editable, maxScore, score, notes, t }: CriterionRowProps) {
  return (
    <TableRow key={criterion.id}>
      <TableCell>
        <Box>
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
                criterion.source === EvaluationCriterionSource.AttendancePerformance
                  ? t("evaluation.autoCalculated")
                  : t("evaluation.criterion")
              }
              color={
                criterion.source === EvaluationCriterionSource.AttendancePerformance
                  ? "info"
                  : "default"
              }
              variant="outlined"
              sx={{ fontSize: "0.7rem", height: 20 }}
            />
          </Box>
        </Box>
      </TableCell>
      <TableCell align="right">{criterion.maxScore}</TableCell>
      <TableCell align="right">{criterion.weight}%</TableCell>
      <TableCell align="right" sx={{ minWidth: 120 }}>
        {editable ? (
          <Controller
            name={`items.${index}.score`}
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                value={field.value ?? 0}
                type="number"
                size="small"
                slotProps={{ htmlInput: { min: 0, max: maxScore, step: 0.5 } }}
                sx={{ width: 100 }}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                onChange={(e) => field.onChange(Number(e.target.value))}
              />
            )}
          />
        ) : (
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {score}
          </Typography>
        )}
      </TableCell>
      <TableCell>
        {editable ? (
          <Controller
            name={`items.${index}.notes`}
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                value={field.value ?? ""}
                size="small"
                fullWidth
                multiline
                maxRows={3}
              />
            )}
          />
        ) : (
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {notes || "-"}
          </Typography>
        )}
      </TableCell>
    </TableRow>
  );
}

export function SelfEvaluationPage() {
  const { t } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canSelfEvaluate = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.selfEvaluate,
  );

  const [selectedPeriodId, setSelectedPeriodId] = useState<number>(
    UNSELECTED_PERIOD_ID,
  );
  const [selectedYear, setSelectedYear] = useState<number>(0);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number>(0);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);

  const { data: periodsData, isLoading: periodsLoading } = useSelfEvaluationPeriods();
  const periods = useMemo(() => periodsData?.data ?? [], [periodsData]);

  const selectablePeriods = useMemo(
    () =>
      periods.filter(
        (p) =>
          p.status === EvaluationPeriodStatus.Open ||
          p.status === EvaluationPeriodStatus.Closed,
      ),
    [periods],
  );

  const yearOptions = useMemo(() => {
    const years = new Set<number>();
    for (const period of selectablePeriods) {
      const year = Number(period.startDate.slice(0, 4));
      if (Number.isFinite(year)) {
        years.add(year);
      }
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [selectablePeriods]);

  const defaultPeriodId = useMemo(
    () => pickDefaultPeriodId(selectablePeriods),
    [selectablePeriods],
  );

  const activePeriodId =
    selectedPeriodId === UNSELECTED_PERIOD_ID
      ? defaultPeriodId
      : selectedPeriodId;

  const selectedPeriod = useMemo(
    () => periods.find((p) => p.id === activePeriodId),
    [periods, activePeriodId],
  );

  const activeYear = useMemo(() => {
    if (selectedYear !== 0) return selectedYear;
    if (selectedPeriod) {
      return Number(selectedPeriod.startDate.slice(0, 4));
    }
    return yearOptions[0] ?? 0;
  }, [selectedYear, selectedPeriod, yearOptions]);

  const periodsForYear = useMemo(
    () =>
      selectablePeriods.filter(
        (period) => period.startDate.slice(0, 4) === String(activeYear),
      ),
    [selectablePeriods, activeYear],
  );

  const {
    data: selfEvalData,
    isLoading: selfEvalLoading,
    isError: selfEvalError,
  } = useSelfEvaluation(activePeriodId);

  const { data: templatesData } = useEvaluationTemplates();
  const templates = useMemo(() => templatesData?.data ?? [], [templatesData]);

  const activeTemplateId = selfEvalData?.data?.templateId ?? selectedTemplateId;
  const { data: templateData, isLoading: templateLoading } =
    useEvaluationTemplate(activeTemplateId);

  const criteria = useMemo(() => templateData?.data?.criteria ?? [], [templateData]);
  const criteriaMap = useMemo(
    () => new Map(criteria.map((c) => [c.id, c])),
    [criteria],
  );

  const evaluation = selfEvalData?.data;
  const hasEvaluation = !!evaluation;
  const selfEvalRequestFailed =
    selfEvalData !== undefined && !selfEvalData.success;
  const selfEvalNotFound =
    selfEvalRequestFailed &&
    selfEvalData?.message === SELF_EVAL_NOT_FOUND_MESSAGE;
  const selfEvalBlocked = selfEvalRequestFailed && !selfEvalNotFound;
  const selfEvalFailureMessage =
    selfEvalData?.message?.trim() || t("evaluation.loadError");
  const canEdit =
    !!evaluation &&
    isEditable(evaluation.status) &&
    selectedPeriod?.status === EvaluationPeriodStatus.Open;
  const isCreateMode = !hasEvaluation && activePeriodId > 0;
  const canCreateEvaluation =
    isCreateMode && selectedPeriod?.status === EvaluationPeriodStatus.Open;

  const createMutation = useCreateSelfEvaluation();
  const updateMutation = useUpdateSelfEvaluation();
  const submitMutation = useSubmitSelfEvaluation();

  const formSchema = useMemo(() => createSelfEvaluationSchema(t), [t]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateSelfEvaluationFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { periodId: 0, templateId: 0, items: [] },
  });

  const editableCriteria = useMemo(() => {
    return criteria.filter((c) => c.source === EvaluationCriterionSource.Manual);
  }, [criteria]);

  const editableItemCount = useMemo(() => {
    if (!evaluation) return 0;
    return evaluation.items.filter(
      (item) =>
        criteriaMap.get(item.criterionId)?.source ===
        EvaluationCriterionSource.Manual,
    ).length;
  }, [evaluation, criteriaMap]);

  useEffect(() => {
    if (!evaluation) return;
    reset({
      periodId: evaluation.periodId,
      templateId: evaluation.templateId,
      items: evaluation.items.map((item) => ({
        criterionId: item.criterionId,
        score: item.score,
        notes: item.notes ?? "",
      })),
    });
  }, [evaluation, reset]);

  useEffect(() => {
    if (hasEvaluation || selectedTemplateId === 0) return;
    if (templateData?.data?.id !== selectedTemplateId) return;
    reset({
      periodId: activePeriodId,
      templateId: selectedTemplateId,
      items: templateData.data.criteria
        .filter((c) => c.source === EvaluationCriterionSource.Manual)
        .map((c) => ({ criterionId: c.id, score: 0, notes: "" })),
    });
  }, [hasEvaluation, selectedTemplateId, activePeriodId, templateData, reset]);

  function handlePeriodChange(newPeriodId: number) {
    setSelectedPeriodId(newPeriodId);
    setSelectedTemplateId(0);
    reset({ periodId: newPeriodId, templateId: 0, items: [] });
  }

  function handleYearChange(year: number) {
    setSelectedYear(year);

    const yearPeriods = selectablePeriods.filter(
      (period) => period.startDate.slice(0, 4) === String(year),
    );

    const nextPeriodId = pickDefaultPeriodId(yearPeriods);
    if (nextPeriodId > 0) {
      handlePeriodChange(nextPeriodId);
    }
  }

  function handleTemplateChange(templateId: number) {
    setSelectedTemplateId(templateId);
    reset({ periodId: activePeriodId, templateId, items: [] });
  }

  function handleCreateSubmit(data: CreateSelfEvaluationFormData) {
    createMutation.mutate(
      {
        employeeId: 0,
        periodId: data.periodId,
        templateId: data.templateId,
        items: data.items,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("evaluation.selfCreateSuccess"));
          } else {
            showError(result.message || t("evaluation.selfCreateError"));
          }
        },
        onError: () => showError(t("evaluation.selfCreateError")),
      },
    );
  }

  function handleUpdateSubmit(data: CreateSelfEvaluationFormData) {
    if (!evaluation) return;

    const items = evaluation.items
      .map((evaluationItem, index) => ({
        evaluationItem,
        formItem: data.items[index],
      }))
      .filter(
        ({ evaluationItem }) =>
          criteriaMap.get(evaluationItem.criterionId)?.source ===
          EvaluationCriterionSource.Manual,
      )
      .map(({ evaluationItem, formItem }) => ({
        criterionId: evaluationItem.criterionId,
        score: formItem?.score ?? evaluationItem.score,
        notes: formItem?.notes ?? "",
      }));

    if (items.length === 0) return;

    updateMutation.mutate(
      { id: evaluation.id, data: { items } },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("evaluation.selfUpdateSuccess"));
          } else {
            showError(result.message || t("evaluation.selfUpdateError"));
          }
        },
        onError: () => showError(t("evaluation.selfUpdateError")),
      },
    );
  }

  function handleSubmitForApproval() {
    if (!evaluation) return;
    submitMutation.mutate(evaluation.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("evaluation.submitSuccess"));
          setSubmitDialogOpen(false);
        } else {
          showError(result.message || t("evaluation.submitError"));
        }
      },
      onError: () => showError(t("evaluation.submitError")),
    });
  }

  if (!canSelfEvaluate) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("evaluation.selfEvaluationTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("evaluation.selfEvaluationTitle") },
          ]}
        />
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <AccessDenied />
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell width="list">
      <PageHeader
        title={t("evaluation.selfEvaluationTitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("evaluation.selfEvaluationTitle") },
        ]}
      />

      <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3, mb: 3 }}>
        <Box sx={{ p: 2.5, borderBottom: 1, borderColor: "divider" }}>
          <Grid container spacing={2} sx={{ alignItems: "center" }}>
            {yearOptions.length > 0 && activeYear > 0 && (
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel id="self-eval-year-label">
                    {t("evaluation.year")}
                  </InputLabel>
                  <Select
                    id="self-eval-year"
                    labelId="self-eval-year-label"
                    value={activeYear}
                    label={t("evaluation.year")}
                    onChange={(e) => handleYearChange(Number(e.target.value))}
                  >
                    {yearOptions.map((year) => (
                      <MenuItem key={year} value={year}>
                        {year}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            )}

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <FormControl fullWidth size="small">
                <InputLabel id="self-eval-period-label">
                  {t("evaluation.period")}
                </InputLabel>
                <Select
                  id="self-eval-period"
                  labelId="self-eval-period-label"
                  value={activePeriodId}
                  label={t("evaluation.period")}
                  onChange={(e) => handlePeriodChange(Number(e.target.value))}
                >
                  <MenuItem value={0}>{t("evaluation.selectPeriod")}</MenuItem>
                  {periodsForYear.map((period) => (
                    <MenuItem
                      key={period.id}
                      value={period.id}
                      sx={{ justifyContent: "space-between" }}
                    >
                      <Typography variant="body2" component="span">
                        {period.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "text.secondary" }}>
                        {t(
                          EVALUATION_PERIOD_STATUS_KEYS[period.status] ??
                            "evaluationPeriod.draft",
                        )}
                      </Typography>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        {activePeriodId === 0 && (
          <Box sx={{ py: 8, textAlign: "center" }}>
            {!periodsLoading && selectablePeriods.length === 0 ? (
              <EmptyState
                title={t("common.noData")}
                description={t("common.noData")}
              />
            ) : (
              <EmptyState
                title={t("evaluation.selectPeriod")}
                description={t("evaluation.selectPeriod")}
              />
            )}
          </Box>
        )}

        {activePeriodId > 0 && (periodsLoading || selfEvalLoading) && (
          <LoadingSkeleton rows={3} columns={4} />
        )}

        {activePeriodId > 0 && selfEvalError && (
          <Box sx={{ p: 3 }}>
            <PageError message={t("evaluation.loadError")} />
          </Box>
        )}

        {activePeriodId > 0 &&
          !periodsLoading &&
          !selfEvalLoading &&
          !selfEvalError &&
          selfEvalBlocked && (
            <Box sx={{ p: 3 }}>
              <PageError message={selfEvalFailureMessage} />
            </Box>
          )}

        {activePeriodId > 0 && !periodsLoading && !selfEvalLoading && !selfEvalError && !selfEvalBlocked && canCreateEvaluation && (
          <Box sx={{ p: 3 }}>
            <Alert severity="info" sx={{ mb: 3 }}>
              {t("evaluation.noSelfEvaluation")}
            </Alert>

            {templates.length === 0 ? (
              <EmptyState
                title={t("evaluation.selectTemplate")}
                description={t("evaluation.selectTemplate")}
              />
            ) : (
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="self-eval-template-label">
                      {t("evaluation.template")}
                    </InputLabel>
                    <Select
                      id="self-eval-template"
                      labelId="self-eval-template-label"
                      value={selectedTemplateId}
                      label={t("evaluation.template")}
                      onChange={(e) => handleTemplateChange(Number(e.target.value))}
                    >
                      <MenuItem value={0}>{t("evaluation.selectTemplate")}</MenuItem>
                      {templates.filter((tpl) => tpl.isActive).map((tpl) => (
                        <MenuItem key={tpl.id} value={tpl.id}>
                          {tpl.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {selectedTemplateId > 0 && templateLoading && (
                  <Grid size={{ xs: 12 }}>
                    <LoadingSkeleton rows={5} columns={5} />
                  </Grid>
                )}

                {selectedTemplateId > 0 && !templateLoading && (
                  <Grid size={{ xs: 12 }}>
                    <form onSubmit={handleSubmit(handleCreateSubmit)}>
                      <input type="hidden" {...control.register("periodId")} />
                      <input type="hidden" {...control.register("templateId")} />
                      <TableRegion label={t("evaluation.items")}>
                        <Table aria-label={t("evaluation.items")}>
                          <TableHead>
                            <TableRow>
                              <TableCell>{t("evaluation.criterion")}</TableCell>
                              <TableCell align="right">{t("evaluation.maxScore")}</TableCell>
                              <TableCell align="right">{t("evaluation.weight")}</TableCell>
                              <TableCell align="right" sx={{ minWidth: 120 }}>
                                {t("evaluation.score")}
                              </TableCell>
                              <TableCell>{t("evaluation.notes")}</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {editableCriteria.map((criterion, index) => (
                              <CriterionRow
                                key={criterion.id}
                                criterion={criterion}
                                index={index}
                                control={control}
                                editable={true}
                                maxScore={criterion.maxScore}
                                score={0}
                                notes=""
                                t={t}
                              />
                            ))}
                          </TableBody>
                        </Table>
                      </TableRegion>

                      {errors.items && (
                        <FormHelperText error sx={{ ms: 2 }}>
                          {errors.items.message}
                        </FormHelperText>
                      )}

                      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 2 }}>
                        <Button
                          variant="contained"
                          type="submit"
                          startIcon={<SaveIcon />}
                          disabled={
                            createMutation.isPending ||
                            updateMutation.isPending ||
                            editableCriteria.length === 0
                          }
                        >
                          {t("common.save")}
                        </Button>
                      </Box>
                    </form>
                  </Grid>
                )}
              </Grid>
            )}
          </Box>
        )}

        {activePeriodId > 0 && !periodsLoading && !selfEvalLoading && !selfEvalError && !selfEvalBlocked && isCreateMode && !canCreateEvaluation && (
          <Box sx={{ p: 3 }}>
            <Alert severity="info">
              {t("evaluation.noSelfEvaluation")}
            </Alert>
          </Box>
        )}

        {activePeriodId > 0 && !periodsLoading && !selfEvalLoading && !selfEvalError && hasEvaluation && (
          <Box sx={{ p: 3 }}>
            {templateLoading ? (
              <LoadingSkeleton rows={3} columns={5} />
            ) : (
              <>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {evaluation.templateName}
              </Typography>
              <StatusBadge
                label={t(getStatusLabelKey(evaluation.status))}
                variant={getStatusVariant(evaluation.status)}
              />
            </Box>

            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("evaluation.period")}: <strong>{evaluation.periodName}</strong>
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("evaluation.totalScore")}: <strong>{evaluation.totalScore}</strong>
                </Typography>
              </Grid>
            </Grid>

            {canEdit ? (
              <form onSubmit={handleSubmit(handleUpdateSubmit)}>
                <input type="hidden" {...control.register("periodId")} />
                <input type="hidden" {...control.register("templateId")} />
                <Divider sx={{ mb: 2 }} />
                <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                  {t("evaluation.items")}
                </Typography>
                <TableRegion label={t("evaluation.items")}>
                  <Table aria-label={t("evaluation.items")}>
                    <TableHead>
                      <TableRow>
                        <TableCell>{t("evaluation.criterion")}</TableCell>
                        <TableCell align="right">{t("evaluation.maxScore")}</TableCell>
                        <TableCell align="right">{t("evaluation.weight")}</TableCell>
                        <TableCell align="right" sx={{ minWidth: 120 }}>
                          {t("evaluation.score")}
                        </TableCell>
                        <TableCell>{t("evaluation.notes")}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {evaluation.items.map((item, index) => {
                        const criterion = criteriaMap.get(item.criterionId);
                        const isManual = criterion?.source === EvaluationCriterionSource.Manual;
                        return (
                          <TableRow key={item.criterionId}>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {item.criterionName}
                              </Typography>
                              {criterion?.description && (
                                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                                  {criterion.description}
                                </Typography>
                              )}
                              <Box sx={{ mt: 0.5 }}>
                                <Chip
                                  size="small"
                                  label={
                                    !isManual
                                      ? t("evaluation.autoCalculated")
                                      : t("evaluation.criterion")
                                  }
                                  color={!isManual ? "info" : "default"}
                                  variant="outlined"
                                  sx={{ fontSize: "0.7rem", height: 20 }}
                                />
                              </Box>
                            </TableCell>
                            <TableCell align="right">{item.maxScore}</TableCell>
                            <TableCell align="right">{item.weight}%</TableCell>
                            <TableCell align="right">
                              {isManual ? (
                                <Controller
                                  name={`items.${index}.score`}
                                  control={control}
                                  defaultValue={item.score}
                                  render={({ field, fieldState }) => (
                                    <TextField
                                      {...field}
                                      value={field.value ?? item.score}
                                      type="number"
                                      size="small"
                                      slotProps={{ htmlInput: { min: 0, max: item.maxScore, step: 0.5 } }}
                                      sx={{ width: 100 }}
                                      error={!!fieldState.error}
                                      helperText={fieldState.error?.message}
                                      onChange={(e) => field.onChange(Number(e.target.value))}
                                    />
                                  )}
                                />
                              ) : (
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                  {item.score}
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell>
                              {isManual ? (
                                <Controller
                                  name={`items.${index}.notes`}
                                  control={control}
                                  defaultValue={item.notes ?? ""}
                                  render={({ field }) => (
                                    <TextField
                                      {...field}
                                      value={field.value ?? ""}
                                      size="small"
                                      fullWidth
                                      multiline
                                      maxRows={3}
                                    />
                                  )}
                                />
                              ) : (
                                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                                  {item.notes || "-"}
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
                  <FormHelperText error sx={{ ms: 2 }}>
                    {errors.items.message}
                  </FormHelperText>
                )}

                <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 2 }}>
                  <Button
                    variant="contained"
                    type="submit"
                    startIcon={<SaveIcon />}
                    disabled={
                      createMutation.isPending ||
                      updateMutation.isPending ||
                      editableItemCount === 0
                    }
                  >
                    {t("common.save")}
                  </Button>
                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<SendIcon />}
                    onClick={() => setSubmitDialogOpen(true)}
                    disabled={createMutation.isPending || updateMutation.isPending}
                  >
                    {t("evaluation.selfEvaluate")}
                  </Button>
                </Box>
              </form>
            ) : (
              <>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                  {t("evaluation.items")}
                </Typography>
                <TableRegion label={t("evaluation.items")}>
                  <Table aria-label={t("evaluation.items")}>
                    <TableHead>
                      <TableRow>
                        <TableCell>{t("evaluation.criterion")}</TableCell>
                        <TableCell align="right">{t("evaluation.maxScore")}</TableCell>
                        <TableCell align="right">{t("evaluation.weight")}</TableCell>
                        <TableCell align="right">{t("evaluation.score")}</TableCell>
                        <TableCell>{t("evaluation.notes")}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {evaluation.items.map((item) => (
                        <TableRow key={item.criterionId}>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {item.criterionName}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">{item.maxScore}</TableCell>
                          <TableCell align="right">{item.weight}%</TableCell>
                          <TableCell align="right">{item.score}</TableCell>
                          <TableCell>{item.notes || "-"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableRegion>
              </>
            )}

            {evaluation.rejectionReason && (
              <Alert severity="warning" sx={{ mt: 3 }}>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {t("evaluation.rejectionReason")}:
                </Typography>
                {evaluation.rejectionReason}
              </Alert>
            )}
              </>
            )}
          </Box>
        )}
      </Card>

      <ConfirmDialog
        open={submitDialogOpen}
        title={t("evaluation.selfSubmitConfirmTitle")}
        message={t("evaluation.selfSubmitConfirmMessage")}
        confirmLabel={t("evaluation.selfEvaluate")}
        confirmColor="primary"
        loading={submitMutation.isPending}
        onConfirm={handleSubmitForApproval}
        onCancel={() => setSubmitDialogOpen(false)}
      />
    </PageShell>
  );
}
