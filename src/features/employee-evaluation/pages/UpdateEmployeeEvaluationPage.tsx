import { useEffect, useMemo } from "react";

import {
  Box,
  Button,
  CircularProgress,
  Divider,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  DetailRow,
  PageError,
  PageHeader,
  PageLoading,
  SectionCard,
  StatusBadge,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeEvaluation } from "../hooks/useEmployeeEvaluation";
import { useUpdateEmployeeEvaluation } from "../hooks/useUpdateEmployeeEvaluation";
import {
  updateEmployeeEvaluationSchema,
  type UpdateEmployeeEvaluationFormData,
} from "../schemas/employeeEvaluationSchemas";
import {
  STATUS_KEYS,
  getStatusVariant,
  getFinalRateLabel,
  getFinalRateVariant,
} from "../utils/employeeEvaluationUtils";

export function UpdateEmployeeEvaluationPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const evaluationId = Number(id);

  const { data, isLoading, isError, error } = useEmployeeEvaluation(evaluationId);
  const updateMutation = useUpdateEmployeeEvaluation();

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.update,
  );

  const evaluation = data?.data;

  const isEditable =
    evaluation &&
    (evaluation.status === EmployeeEvaluationStatus.Draft ||
      evaluation.status === EmployeeEvaluationStatus.InProgress ||
      evaluation.status === EmployeeEvaluationStatus.Rejected);

  const schema = useMemo(() => updateEmployeeEvaluationSchema(t), [t]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdateEmployeeEvaluationFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      items: [],
    },
  });

  useEffect(() => {
    if (evaluation && evaluation.items.length > 0) {
      reset({
        items: evaluation.items.map((item) => ({
          criterionId: item.criterionId,
          score: item.score,
          notes: item.notes ?? "",
        })),
      });
    }
  }, [evaluation, reset]);

  if (!canUpdate) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("evaluation.updateTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("evaluation.title"), to: "/employee-evaluations" },
            { label: t("common.accessDenied") },
          ]}
        />
        <SectionCard sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="body1" color="text.secondary">
            {t("common.accessDenied")}
          </Typography>
        </SectionCard>
      </Box>
    );
  }

  if (isLoading) return <PageLoading />;
  if (isError || !evaluation)
    return <PageError message={error?.message ?? t("evaluation.noEvaluationDetail")} />;

  if (!isEditable) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("evaluation.updateTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("evaluation.title"), to: "/employee-evaluations" },
            { label: t("evaluation.updateTitle") },
          ]}
        />
        <SectionCard sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="body1" color="text.secondary">
            {t("evaluation.updateError")}
          </Typography>
        </SectionCard>
      </Box>
    );
  }

  function onSubmit(data: UpdateEmployeeEvaluationFormData) {
    updateMutation.mutate(
      {
        id: evaluationId,
        data: {
          items: data.items.map((item) => ({
            criterionId: item.criterionId,
            score: item.score,
            notes: item.notes || undefined,
          })),
        },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("evaluation.updateSuccess"));
            void navigate(`/employee-evaluations/${evaluationId}`);
          } else {
            showError(result.message || t("evaluation.updateError"));
          }
        },
        onError: () => showError(t("evaluation.updateError")),
      },
    );
  }

  return (
    <Box sx={{ maxWidth: 900 }}>
      <PageHeader
        title={t("evaluation.updateTitle")}
        subtitle={evaluation.employeeName}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("evaluation.title"), to: "/employee-evaluations" },
          { label: `#${evaluation.id}` },
          { label: t("evaluation.updateTitle") },
        ]}
      />

      <SectionCard sx={{ mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {evaluation.employeeName}
            </Typography>
            <StatusBadge
              label={t(STATUS_KEYS[evaluation.status] ?? "evaluation.draft")}
              variant={getStatusVariant(evaluation.status)}
            />
          </Box>
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("evaluation.employee")} value={evaluation.employeeName} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("evaluation.evaluator")} value={evaluation.evaluatorName} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("evaluation.period")} value={evaluation.periodName} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("evaluation.template")} value={evaluation.templateName} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("evaluation.totalScore")} value={evaluation.totalScore.toFixed(1)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("evaluation.finalRate")}
              value={
                <StatusBadge
                  label={t(getFinalRateLabel(evaluation.finalRate))}
                  variant={getFinalRateVariant(evaluation.finalRate)}
                />
              }
            />
          </Grid>
        </Grid>
      </SectionCard>

      <form onSubmit={handleSubmit(onSubmit)}>
        <SectionCard sx={{ mb: 3 }} title={t("evaluation.items")}>
          <TableContainer>
            <Table size="small">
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
                {evaluation.items.map((criterionItem, index) => (
                  <TableRow key={criterionItem.criterionId}>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {criterionItem.criterionName}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                        {criterionItem.maxScore}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                        {criterionItem.weight}%
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Controller
                        name={`items.${index}.score`}
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            type="number"
                            size="small"
                            value={field.value ?? 0}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                            inputProps={{
                              min: 0,
                              max: criterionItem.maxScore,
                              step: 0.5,
                            }}
                            sx={{ width: 100 }}
                          />
                        )}
                      />
                    </TableCell>
                    <TableCell>
                      <Controller
                        name={`items.${index}.notes`}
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
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          {errors.items && (
            <Typography variant="body2" color="error" sx={{ mt: 1, mx: 3 }}>
              {errors.items.message}
            </Typography>
          )}
        </SectionCard>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => void navigate(`/employee-evaluations/${evaluationId}`)}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || updateMutation.isPending}
            startIcon={
              isSubmitting || updateMutation.isPending ? (
                <CircularProgress size={16} color="inherit" />
              ) : undefined
            }
          >
            {t("common.save")}
          </Button>
        </Box>
      </form>
    </Box>
  );
}
