import { useMemo, useState } from "react";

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
  TableContainer,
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
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  StatusBadge,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEvaluationPeriods } from "../../evaluation-period/hooks/useEvaluationPeriods";
import { EvaluationPeriodStatus } from "../../evaluation-period/types/evaluationPeriod.types";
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
                inputProps={{ min: 0, max: maxScore, step: 0.5 }}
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

  const [selectedPeriodId, setSelectedPeriodId] = useState<number>(0);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number>(0);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);

  const { data: periodsData, isLoading: periodsLoading } = useEvaluationPeriods();
  const periods = useMemo(() => periodsData?.data ?? [], [periodsData]);

  const {
    data: selfEvalData,
    isLoading: selfEvalLoading,
    isError: selfEvalError,
    error: selfEvalErr,
  } = useSelfEvaluation(selectedPeriodId);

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
  const canEdit = hasEvaluation && evaluation && isEditable(evaluation.status);
  const isCreateMode = !hasEvaluation && selectedPeriodId > 0;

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

  const openPeriods = useMemo(
    () => periods.filter((p) => p.status === EvaluationPeriodStatus.Open),
    [periods],
  );

  const editableCriteria = useMemo(() => {
    return criteria.filter((c) => c.source === EvaluationCriterionSource.Manual);
  }, [criteria]);

  function handlePeriodChange(newPeriodId: number) {
    setSelectedPeriodId(newPeriodId);
    setSelectedTemplateId(0);
    reset({ periodId: newPeriodId, templateId: 0, items: [] });
  }

  function handleTemplateChange(templateId: number) {
    setSelectedTemplateId(templateId);
    const items = editableCriteria
      .filter((c) => c.templateId === templateId)
      .map((c) => ({ criterionId: c.id, score: 0, notes: "" }));
    reset({ periodId: selectedPeriodId, templateId, items });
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
    updateMutation.mutate(
      { id: evaluation.id, data: { items: data.items } },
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
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("evaluation.selfEvaluationTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("evaluation.selfEvaluationTitle") },
          ]}
        />
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <Box sx={{ py: 8, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("common.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("common.noPermission")}
            </Typography>
          </Box>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("evaluation.selfEvaluationTitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("evaluation.selfEvaluationTitle") },
        ]}
      />

      <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3, mb: 3 }}>
        <Box sx={{ p: 2.5, borderBottom: 1, borderColor: "divider" }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>{t("evaluation.period")}</InputLabel>
                <Select
                  value={selectedPeriodId}
                  label={t("evaluation.period")}
                  onChange={(e) => handlePeriodChange(Number(e.target.value))}
                >
                  <MenuItem value={0}>{t("evaluation.selectPeriod")}</MenuItem>
                  {openPeriods.map((period) => (
                    <MenuItem key={period.id} value={period.id}>
                      {period.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        {selectedPeriodId === 0 && (
          <Box sx={{ py: 8, textAlign: "center" }}>
            <EmptyState
              title={t("evaluation.selectPeriod")}
              description={t("evaluation.selectPeriod")}
            />
          </Box>
        )}

        {selectedPeriodId > 0 && (periodsLoading || selfEvalLoading) && (
          <LoadingSkeleton rows={3} columns={4} />
        )}

        {selectedPeriodId > 0 && selfEvalError && (
          <Box sx={{ p: 3 }}>
            <PageError message={selfEvalErr?.message || t("evaluation.loadError")} />
          </Box>
        )}

        {selectedPeriodId > 0 && !periodsLoading && !selfEvalLoading && !selfEvalError && isCreateMode && (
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
                <Grid item xs={12} sm={6} md={4}>
                  <FormControl fullWidth size="small">
                    <InputLabel>{t("evaluation.template")}</InputLabel>
                    <Select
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
                  <Grid item xs={12}>
                    <LoadingSkeleton rows={5} columns={5} />
                  </Grid>
                )}

                {selectedTemplateId > 0 && !templateLoading && (
                  <Grid item xs={12}>
                    <form onSubmit={handleSubmit(handleCreateSubmit)}>
                      <input type="hidden" {...control.register("periodId")} />
                      <input type="hidden" {...control.register("templateId")} />
                      <TableContainer>
                        <Table>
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
                      </TableContainer>

                      {errors.items && (
                        <FormHelperText error sx={{ ml: 2 }}>
                          {errors.items.message}
                        </FormHelperText>
                      )}

                      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 2 }}>
                        <Button
                          variant="contained"
                          type="submit"
                          startIcon={<SaveIcon />}
                          disabled={createMutation.isPending || updateMutation.isPending}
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

        {selectedPeriodId > 0 && !periodsLoading && !selfEvalLoading && !selfEvalError && hasEvaluation && (
          <Box sx={{ p: 3 }}>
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
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("evaluation.period")}: <strong>{evaluation.periodName}</strong>
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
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
                <TableContainer>
                  <Table>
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
                                      inputProps={{ min: 0, max: item.maxScore, step: 0.5 }}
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
                </TableContainer>

                {errors.items && (
                  <FormHelperText error sx={{ ml: 2 }}>
                    {errors.items.message}
                  </FormHelperText>
                )}

                <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 2 }}>
                  <Button
                    variant="contained"
                    type="submit"
                    startIcon={<SaveIcon />}
                    disabled={createMutation.isPending || updateMutation.isPending}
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
                <TableContainer>
                  <Table>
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
                </TableContainer>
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
    </Box>
  );
}
