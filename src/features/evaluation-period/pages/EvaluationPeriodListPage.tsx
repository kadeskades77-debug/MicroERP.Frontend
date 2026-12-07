import { useState } from "react";

import Edit from "@mui/icons-material/Edit";
import Delete from "@mui/icons-material/Delete";
import PlayArrow from "@mui/icons-material/PlayArrow";
import Stop from "@mui/icons-material/Stop";
import Visibility from "@mui/icons-material/Visibility";
import {
  Box,
  Button,
  Card,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDate, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, ConfirmDialog, EmptyState, LoadingSkeleton, PageError, PageHeader, PageShell, StatusBadge, TableRegion } from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { useAuthStore } from "../../auth/store/authStore";
import { useDeleteEvaluationPeriod } from "../hooks/useDeleteEvaluationPeriod";
import { useEvaluationPeriods } from "../hooks/useEvaluationPeriods";
import { useOpenEvaluationPeriod } from "../hooks/useOpenEvaluationPeriod";
import { useCloseEvaluationPeriod } from "../hooks/useCloseEvaluationPeriod";
import { EvaluationPeriodStatus } from "../types/evaluationPeriod.types";
import { EVALUATION_PERIOD_STATUS_KEYS } from "../constants/evaluationPeriodConstants";

function getStatusVariant(
  status: number,
): "default" | "info" | "success" | "warning" | "danger" {
  if (status === EvaluationPeriodStatus.Open) return "success";
  if (status === EvaluationPeriodStatus.Closed) return "default";
  return "info";
}

export function EvaluationPeriodListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.view);
  const canCreate = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.create);
  const canUpdate = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.update);
  const canDelete = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.delete);

  const { data: periodsData, isLoading, isError, error } = useEvaluationPeriods();
  const deleteMutation = useDeleteEvaluationPeriod();
  const openMutation = useOpenEvaluationPeriod();
  const closeMutation = useCloseEvaluationPeriod();

  const periods = periodsData?.data ?? [];
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [openDialogOpen, setOpenDialogOpen] = useState(false);
  const [closeDialogOpen, setCloseDialogOpen] = useState(false);
  const [selectedPeriodId, setSelectedPeriodId] = useState<number | null>(null);

  const filteredPeriods = periods.filter((period) => {
    if (statusFilter !== "" && period.status !== Number(statusFilter)) return false;
    return true;
  });

  if (!canView) {
    return (
      <PageShell width="list">
        <PageHeader title={t("evaluationPeriod.title")} subtitle={t("evaluationPeriod.subtitle")}
          breadcrumbs={[{ label: t("common.home"), to: "/dashboard" }, { label: t("evaluationPeriod.title") }]}
        />
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <AccessDenied />
        </Card>
      </PageShell>
    );
  }

  function handleDelete() {
    if (selectedPeriodId === null) return;
    deleteMutation.mutate(selectedPeriodId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("evaluationPeriod.deleteSuccess"));
          setDeleteDialogOpen(false);
          setSelectedPeriodId(null);
        } else {
          showError(result.message || t("evaluationPeriod.deleteError"));
        }
      },
      onError: () => showError(t("evaluationPeriod.deleteError")),
    });
  }

  function handleOpen() {
    if (selectedPeriodId === null) return;
    openMutation.mutate(selectedPeriodId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("evaluationPeriod.openSuccess"));
          setOpenDialogOpen(false);
          setSelectedPeriodId(null);
        } else {
          showError(result.message || t("evaluationPeriod.openError"));
        }
      },
      onError: () => showError(t("evaluationPeriod.openError")),
    });
  }

  function handleClose() {
    if (selectedPeriodId === null) return;
    closeMutation.mutate(selectedPeriodId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("evaluationPeriod.closeSuccess"));
          setCloseDialogOpen(false);
          setSelectedPeriodId(null);
        } else {
          showError(result.message || t("evaluationPeriod.closeError"));
        }
      },
      onError: () => showError(t("evaluationPeriod.closeError")),
    });
  }

  return (
    <PageShell width="list">
      <PageHeader title={t("evaluationPeriod.title")} subtitle={t("evaluationPeriod.subtitle")}
        breadcrumbs={[{ label: t("common.home"), to: "/dashboard" }, { label: t("evaluationPeriod.title") }]}
        actions={canCreate ? (
          <Button variant="contained" onClick={() => navigate("/evaluation-periods/new")}>
            {t("evaluationPeriod.create")}
          </Button>
        ) : undefined}
      />
      <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
        <Box sx={{ display: "flex", gap: 1.5, p: 2.5, borderBottom: 1, borderColor: "divider", flexWrap: "wrap" }}>
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel id="evaluation-period-status-label">{t("evaluationPeriod.filterStatus")}</InputLabel>
            <Select value={statusFilter} id="evaluation-period-status" labelId="evaluation-period-status-label" label={t("evaluationPeriod.filterStatus")}
              onChange={(e) => setStatusFilter(e.target.value)} sx={{ backgroundColor: "background.default" }}>
              <MenuItem value="">{t("common.all")}</MenuItem>
              <MenuItem value={String(EvaluationPeriodStatus.Draft)}>{t("evaluationPeriod.statusDraft")}</MenuItem>
              <MenuItem value={String(EvaluationPeriodStatus.Open)}>{t("evaluationPeriod.statusOpen")}</MenuItem>
              <MenuItem value={String(EvaluationPeriodStatus.Closed)}>{t("evaluationPeriod.statusClosed")}</MenuItem>
            </Select>
          </FormControl>
        </Box>
        {isLoading && <LoadingSkeleton rows={5} columns={6} />}
        {isError && <Box sx={{ p: 3 }}><PageError message={error?.message ?? t("evaluationPeriod.loadError")} /></Box>}
        {!isLoading && !isError && filteredPeriods.length === 0 && (
          <EmptyState title={t("evaluationPeriod.noPeriods")} description={t("evaluationPeriod.noPeriodsDescription")}
            action={canCreate ? (
              <Button variant="contained" onClick={() => navigate("/evaluation-periods/new")}>{t("evaluationPeriod.create")}</Button>
            ) : undefined}
          />
        )}
        {!isLoading && !isError && filteredPeriods.length > 0 && (
          <TableRegion label={t("evaluationPeriod.title")}>
            <Table sx={{ minWidth: { xs: 600, sm: 800 } }} aria-label={t("evaluationPeriod.title")}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("evaluationPeriod.name")}</TableCell>
                  <TableCell>{t("evaluationPeriod.startDate")}</TableCell>
                  <TableCell>{t("evaluationPeriod.endDate")}</TableCell>
                  <TableCell align="right">{t("evaluationPeriod.status")}</TableCell>
                  <TableCell align="right">{t("evaluationPeriod.active")}</TableCell>
                  <TableCell sx={{ width: 160 }} align="right">{t("common.actions")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredPeriods.map((period) => (
                  <TableRow
                    key={period.id}
                    hover
                    sx={{ cursor: "pointer", "&:hover": { backgroundColor: "action.hover" } }}
                    {...rowKeyboardProps(() => navigate(`/evaluation-periods/${period.id}`))}
                    onClick={() => navigate(`/evaluation-periods/${period.id}`)}
                  >
                    <TableCell><Typography variant="body2" sx={{ fontWeight: 500 }}>{period.name}</Typography></TableCell>
                    <TableCell><Typography variant="body2" sx={{ color: "text.secondary" }}>{formatDate(period.startDate)}</Typography></TableCell>
                    <TableCell><Typography variant="body2" sx={{ color: "text.secondary" }}>{formatDate(period.endDate)}</Typography></TableCell>
                    <TableCell align="right">
                      <StatusBadge label={t(EVALUATION_PERIOD_STATUS_KEYS[period.status] ?? "evaluationPeriod.statusDraft")} variant={getStatusVariant(period.status)} />
                    </TableCell>
                    <TableCell align="right">
                      <StatusBadge label={period.isActive ? t("evaluationPeriod.active") : t("evaluationPeriod.inactive")} variant={period.isActive ? "success" : "default"} />
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                        <Tooltip title={t("common.view")}>
                          <IconButton
                            size="small"
                            aria-label={t("common.view")}
                            onClick={() => navigate(`/evaluation-periods/${period.id}`)}
                            sx={{ color: "text.secondary" }}
                          >
                            <Visibility fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {canUpdate && period.status === EvaluationPeriodStatus.Draft && (
                          <Tooltip title={t("common.edit")}>
                            <IconButton size="small" aria-label={t("common.edit")} onClick={() => navigate(`/evaluation-periods/${period.id}/edit`)} sx={{ color: "text.secondary" }}>
                              <Edit fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {canUpdate && period.status === EvaluationPeriodStatus.Draft && (
                          <Tooltip title={t("evaluationPeriod.open")}>
                            <IconButton size="small" aria-label={t("evaluationPeriod.open")} onClick={() => { setSelectedPeriodId(period.id); setOpenDialogOpen(true); }} sx={{ color: "success.main" }}>
                              <PlayArrow fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {canUpdate && period.status === EvaluationPeriodStatus.Open && (
                          <Tooltip title={t("evaluationPeriod.close")}>
                            <IconButton size="small" aria-label={t("evaluationPeriod.close")} onClick={() => { setSelectedPeriodId(period.id); setCloseDialogOpen(true); }} sx={{ color: "warning.main" }}>
                              <Stop fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {canDelete && period.status === EvaluationPeriodStatus.Draft && (
                          <Tooltip title={t("common.delete")}>
                            <IconButton size="small" aria-label={t("common.delete")} onClick={() => { setSelectedPeriodId(period.id); setDeleteDialogOpen(true); }} sx={{ color: "error.main" }}>
                              <Delete fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </Card>
      <ConfirmDialog open={deleteDialogOpen} title={t("evaluationPeriod.deleteTitle")} message={t("evaluationPeriod.deleteConfirm")}
        confirmLabel={t("common.delete")} confirmColor="error" loading={deleteMutation.isPending}
        onConfirm={handleDelete} onCancel={() => { setDeleteDialogOpen(false); setSelectedPeriodId(null); }}
      />
      <ConfirmDialog open={openDialogOpen} title={t("evaluationPeriod.openConfirmTitle")} message={t("evaluationPeriod.openConfirmMessage")}
        confirmLabel={t("evaluationPeriod.open")} confirmColor="success" loading={openMutation.isPending}
        onConfirm={handleOpen} onCancel={() => { setOpenDialogOpen(false); setSelectedPeriodId(null); }}
      />
      <ConfirmDialog open={closeDialogOpen} title={t("evaluationPeriod.closeConfirmTitle")} message={t("evaluationPeriod.closeConfirmMessage")}
        confirmLabel={t("evaluationPeriod.close")} confirmColor="warning" loading={closeMutation.isPending}
        onConfirm={handleClose} onCancel={() => { setCloseDialogOpen(false); setSelectedPeriodId(null); }}
      />
    </PageShell>
  );
}
