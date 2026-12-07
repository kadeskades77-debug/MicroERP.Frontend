import Delete from "@mui/icons-material/Delete";
import Edit from "@mui/icons-material/Edit";
import PlayArrow from "@mui/icons-material/PlayArrow";
import Stop from "@mui/icons-material/Stop";
import { Box, Button, Divider, Grid, Typography } from "@mui/material";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDate, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { typeScale } from "../../../app/theme/tokens";
import {
  AccessDenied,
  ConfirmDialog,
  DetailRow,
  PageError,
  PageHeader,
  PageLoading,
  PageShell,
  SectionCard,
  StatusBadge,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useCloseEvaluationPeriod } from "../hooks/useCloseEvaluationPeriod";
import { useDeleteEvaluationPeriod } from "../hooks/useDeleteEvaluationPeriod";
import { useEvaluationPeriod } from "../hooks/useEvaluationPeriod";
import { useOpenEvaluationPeriod } from "../hooks/useOpenEvaluationPeriod";
import { EvaluationPeriodStatus } from "../types/evaluationPeriod.types";
import { EVALUATION_PERIOD_STATUS_KEYS } from "../constants/evaluationPeriodConstants";

function getStatusVariant(
  status: number,
): "default" | "info" | "success" | "warning" | "danger" {
  if (status === EvaluationPeriodStatus.Open) return "success";
  if (status === EvaluationPeriodStatus.Closed) return "default";
  return "info";
}

export function EvaluationPeriodDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const periodId = Number(id);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.view,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.delete,
  );

  const { data, isLoading, isError, error } = useEvaluationPeriod(periodId);
  const deleteMutation = useDeleteEvaluationPeriod();
  const openMutation = useOpenEvaluationPeriod();
  const closeMutation = useCloseEvaluationPeriod();

  const period = data?.data;
  const isDraft = period?.status === EvaluationPeriodStatus.Draft;
  const isOpen = period?.status === EvaluationPeriodStatus.Open;

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [openDialogOpen, setOpenDialogOpen] = useState(false);
  const [closeDialogOpen, setCloseDialogOpen] = useState(false);

  if (!canView) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("evaluationPeriod.title")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("evaluationPeriod.title"), to: "/evaluation-periods" },
            { label: t("common.accessDenied") },
          ]}
        />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  if (isLoading) return <PageLoading />;
  if (isError || !period)
    return <PageError message={error?.message ?? t("evaluationPeriod.loadError")} />;

  function handleDelete() {
    deleteMutation.mutate(periodId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("evaluationPeriod.deleteSuccess"));
          void navigate("/evaluation-periods");
        } else {
          showError(result.message || t("evaluationPeriod.deleteError"));
          setDeleteDialogOpen(false);
        }
      },
      onError: () => showError(t("evaluationPeriod.deleteError")),
    });
  }

  function handleOpen() {
    openMutation.mutate(periodId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("evaluationPeriod.openSuccess"));
          setOpenDialogOpen(false);
        } else {
          showError(result.message || t("evaluationPeriod.openError"));
        }
      },
      onError: () => showError(t("evaluationPeriod.openError")),
    });
  }

  function handleClose() {
    closeMutation.mutate(periodId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("evaluationPeriod.closeSuccess"));
          setCloseDialogOpen(false);
        } else {
          showError(result.message || t("evaluationPeriod.closeError"));
        }
      },
      onError: () => showError(t("evaluationPeriod.closeError")),
    });
  }

  return (
    <PageShell width="form">
      <PageHeader
        title={period.name}
        subtitle={t("evaluationPeriod.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("evaluationPeriod.title"), to: "/evaluation-periods" },
          { label: period.name },
        ]}
        actions={
          canUpdate && isDraft ? (
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <Button
                variant="outlined"
                startIcon={<Edit />}
                onClick={() => navigate(`/evaluation-periods/${periodId}/edit`)}
              >
                {t("common.edit")}
              </Button>
              <Button
                variant="contained"
                color="success"
                startIcon={<PlayArrow />}
                onClick={() => setOpenDialogOpen(true)}
              >
                {t("evaluationPeriod.open")}
              </Button>
            </Box>
          ) : canUpdate && isOpen ? (
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <Button
                variant="outlined"
                color="warning"
                startIcon={<Stop />}
                onClick={() => setCloseDialogOpen(true)}
              >
                {t("evaluationPeriod.close")}
              </Button>
            </Box>
          ) : undefined
        }
      />

      <SectionCard sx={{ mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: typeScale.pageTitle.fontWeight }}>
              {period.name}
            </Typography>
            <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
              <StatusBadge
                label={t(EVALUATION_PERIOD_STATUS_KEYS[period.status] ?? "evaluationPeriod.draft")}
                variant={getStatusVariant(period.status)}
              />
              <StatusBadge
                label={period.isActive ? t("evaluationPeriod.active") : t("evaluationPeriod.inactive")}
                variant={period.isActive ? "success" : "default"}
              />
            </Box>
          </Box>
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("evaluationPeriod.name")} value={period.name} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("evaluationPeriod.status")} value={t(EVALUATION_PERIOD_STATUS_KEYS[period.status] ?? "evaluationPeriod.draft")} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("evaluationPeriod.startDate")} value={formatDate(period.startDate)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("evaluationPeriod.endDate")} value={formatDate(period.endDate)} />
          </Grid>
        </Grid>

        {canDelete && isDraft && (
          <>
            <Divider sx={{ my: 3 }} />
            <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                variant="outlined"
                color="error"
                startIcon={<Delete />}
                onClick={() => setDeleteDialogOpen(true)}
              >
                {t("common.delete")}
              </Button>
            </Box>
          </>
        )}
      </SectionCard>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("evaluationPeriod.deleteTitle")}
        message={t("evaluationPeriod.deleteConfirm")}
        confirmLabel={t("common.delete")}
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />
      <ConfirmDialog
        open={openDialogOpen}
        title={t("evaluationPeriod.openConfirmTitle")}
        message={t("evaluationPeriod.openConfirmMessage")}
        confirmLabel={t("evaluationPeriod.open")}
        confirmColor="success"
        loading={openMutation.isPending}
        onConfirm={handleOpen}
        onCancel={() => setOpenDialogOpen(false)}
      />
      <ConfirmDialog
        open={closeDialogOpen}
        title={t("evaluationPeriod.closeConfirmTitle")}
        message={t("evaluationPeriod.closeConfirmMessage")}
        confirmLabel={t("evaluationPeriod.close")}
        confirmColor="warning"
        loading={closeMutation.isPending}
        onConfirm={handleClose}
        onCancel={() => setCloseDialogOpen(false)}
      />
    </PageShell>
  );
}
