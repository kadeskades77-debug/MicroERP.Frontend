import { useState } from "react";

import CheckCircle from "@mui/icons-material/CheckCircle";
import Cancel from "@mui/icons-material/Cancel";
import Send from "@mui/icons-material/Send";
import Edit from "@mui/icons-material/Edit";
import Delete from "@mui/icons-material/Delete";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  ConfirmDialog,
  DetailRow,
  PageError,
  PageHeader,
  PageLoading,
  SectionCard,
  StatusBadge,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useApproveEmployeeEvaluation } from "../hooks/useApproveEmployeeEvaluation";
import { useDeleteEmployeeEvaluation } from "../hooks/useDeleteEmployeeEvaluation";
import { useEmployeeEvaluation } from "../hooks/useEmployeeEvaluation";
import { useRejectEmployeeEvaluation } from "../hooks/useRejectEmployeeEvaluation";
import { useSubmitEmployeeEvaluation } from "../hooks/useSubmitEmployeeEvaluation";
import {
  STATUS_KEYS,
  getStatusVariant,
  getFinalRateLabel,
  getFinalRateVariant,
} from "../utils/employeeEvaluationUtils";

export function EmployeeEvaluationDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const evaluationId = Number(id);

  const { data, isLoading, isError, error } = useEmployeeEvaluation(evaluationId);
  const submitMutation = useSubmitEmployeeEvaluation();
  const approveMutation = useApproveEmployeeEvaluation();
  const rejectMutation = useRejectEmployeeEvaluation();
  const deleteMutation = useDeleteEmployeeEvaluation();

  const evaluation = data?.data;

  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);

  const canView = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.view);
  const canUpdate = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.update);
  const canDelete = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.delete);
  const canSubmit = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.submit);
  const canApprove = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.approvalApprove);
  const canReject = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.approvalReject);

  const canSubmitThis = canSubmit && evaluation && (evaluation.status === EmployeeEvaluationStatus.Draft || evaluation.status === EmployeeEvaluationStatus.InProgress);
  const canApproveThis = canApprove && evaluation && evaluation.status === EmployeeEvaluationStatus.Submitted;
  const canRejectThis = canReject && evaluation && evaluation.status === EmployeeEvaluationStatus.Submitted;
  const canEditThis = canUpdate && evaluation && (evaluation.status === EmployeeEvaluationStatus.Draft || evaluation.status === EmployeeEvaluationStatus.InProgress || evaluation.status === EmployeeEvaluationStatus.Rejected);
  const canDeleteThis = canDelete && evaluation && evaluation.status === EmployeeEvaluationStatus.Draft;

  function handleApprove() {
    if (!evaluation) return;
    approveMutation.mutate(evaluation.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("evaluation.approveSuccess"));
        } else {
          showError(result.message || t("evaluation.approveError"));
        }
      },
      onError: () => showError(t("evaluation.approveError")),
    });
  }

  function handleReject() {
    if (!evaluation || !rejectReason.trim()) return;
    rejectMutation.mutate(
      { id: evaluation.id, data: { reason: rejectReason } },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("evaluation.rejectSuccess"));
            setRejectDialogOpen(false);
            setRejectReason("");
          } else {
            showError(result.message || t("evaluation.rejectError"));
          }
        },
        onError: () => showError(t("evaluation.rejectError")),
      },
    );
  }

  function handleSubmit() {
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

  function handleDelete() {
    if (!evaluation) return;
    deleteMutation.mutate(evaluation.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("evaluation.deleteSuccess"));
          setDeleteDialogOpen(false);
          void navigate("/employee-evaluations");
        } else {
          showError(result.message || t("evaluation.deleteError"));
        }
      },
      onError: () => showError(t("evaluation.deleteError")),
    });
  }

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("evaluation.detailTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("evaluation.title"), to: "/employee-evaluations" },
            { label: t("common.accessDenied") },
          ]}
        />
        <SectionCard sx={{ py: 8, textAlign: "center" }}>
          <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
            {t("common.accessDenied")}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("common.noPermission")}
          </Typography>
        </SectionCard>
      </Box>
    );
  }

  if (isLoading) return <PageLoading />;
  if (isError || !evaluation)
    return <PageError message={error?.message ?? t("evaluation.noEvaluationDetail")} />;

  return (
    <Box sx={{ maxWidth: 900 }}>
      <PageHeader
        title={t("evaluation.detailTitle")}
        subtitle={evaluation.employeeName}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("evaluation.title"), to: "/employee-evaluations" },
          { label: `#${evaluation.id}` },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => void navigate("/employee-evaluations")}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("common.cancel")}
            </Button>
            {canEditThis && (
              <Button
                variant="outlined"
                onClick={() => void navigate(`/employee-evaluations/${evaluation.id}/edit`)}
                startIcon={<Edit />}
              >
                {t("common.edit")}
              </Button>
            )}
            {canSubmitThis && (
              <Button
                variant="contained"
                color="primary"
                onClick={() => setSubmitDialogOpen(true)}
                disabled={submitMutation.isPending}
                startIcon={submitMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <Send />}
              >
                {t("evaluation.submitConfirmTitle")}
              </Button>
            )}
            {canApproveThis && (
              <Button
                variant="contained"
                color="success"
                onClick={handleApprove}
                disabled={approveMutation.isPending}
                startIcon={approveMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <CheckCircle />}
              >
                {t("evaluation.approveConfirmTitle")}
              </Button>
            )}
            {canRejectThis && (
              <Button
                variant="contained"
                color="error"
                onClick={() => setRejectDialogOpen(true)}
                disabled={rejectMutation.isPending}
                startIcon={<Cancel />}
              >
                {t("evaluation.rejectTitle")}
              </Button>
            )}
            {canDeleteThis && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => setDeleteDialogOpen(true)}
                disabled={deleteMutation.isPending}
                startIcon={<Delete />}
              >
                {t("common.delete")}
              </Button>
            )}
          </>
        }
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
            <DetailRow label={t("evaluation.department")} value={evaluation.departmentName} />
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
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("evaluation.year")} value={String(evaluation.year)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("evaluation.month")} value={String(evaluation.month)} />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard sx={{ mb: 3 }} title={t("evaluation.items")}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t("evaluation.criterion")}</TableCell>
                <TableCell align="right">{t("evaluation.maxScore")}</TableCell>
                <TableCell align="right">{t("evaluation.weight")}</TableCell>
                <TableCell align="right">{t("evaluation.score")}</TableCell>
                <TableCell align="right">{t("evaluation.weightedScore")}</TableCell>
                <TableCell>{t("evaluation.notes")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {evaluation.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {item.criterionName}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                      {item.maxScore}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                      {item.weight}%
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
                      {item.score}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
                      {item.weightedScore.toFixed(1)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                      {item.notes || "\u2014"}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </SectionCard>

      {(evaluation.rejectionReason || evaluation.approvedByName || evaluation.rejectedByName) && (
        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("evaluation.submitConfirmTitle")}
          </Typography>
          <Grid container spacing={3}>
            {evaluation.approvedByName && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow label={t("evaluation.approvedBy")} value={evaluation.approvedByName} />
              </Grid>
            )}
            {evaluation.approvedOn && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow label={t("evaluation.approvedOn")} value={new Date(evaluation.approvedOn).toLocaleString()} />
              </Grid>
            )}
            {evaluation.rejectedByName && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow label={t("evaluation.rejectedBy")} value={evaluation.rejectedByName} />
              </Grid>
            )}
            {evaluation.rejectedOn && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow label={t("evaluation.rejectedOn")} value={new Date(evaluation.rejectedOn).toLocaleString()} />
              </Grid>
            )}
            {evaluation.rejectionReason && (
              <Grid size={{ xs: 12 }}>
                <DetailRow label={t("evaluation.rejectionReason")} value={evaluation.rejectionReason} />
              </Grid>
            )}
          </Grid>
        </SectionCard>
      )}

      <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t("evaluation.rejectTitle")}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            multiline
            rows={3}
            fullWidth
            label={t("evaluation.rejectionReason")}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setRejectDialogOpen(false)} disabled={rejectMutation.isPending} sx={{ color: "text.secondary" }}>
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleReject}
            color="error"
            variant="contained"
            disabled={rejectMutation.isPending || !rejectReason.trim()}
            sx={{ minWidth: 100 }}
          >
            {rejectMutation.isPending ? <CircularProgress size={16} color="inherit" /> : t("evaluation.rejectTitle")}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={submitDialogOpen}
        title={t("evaluation.submitConfirmTitle")}
        message={t("evaluation.submitConfirmMessage")}
        confirmLabel={t("evaluation.submitConfirmTitle")}
        confirmColor="primary"
        loading={submitMutation.isPending}
        onConfirm={handleSubmit}
        onCancel={() => setSubmitDialogOpen(false)}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("evaluation.deleteConfirmTitle")}
        message={t("evaluation.deleteConfirmMessage")}
        confirmLabel={t("common.delete")}
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </Box>
  );
}
