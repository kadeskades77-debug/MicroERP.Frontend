import ArrowBack from "@mui/icons-material/ArrowBack";
import { Box, Button, Chip, Grid } from "@mui/material";
import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  AccessDenied,
  ConfirmDialog,
  DetailRow,
  PageError,
  PageHeader,
  PageShell,
  PageLoading,
  SectionCard,
  StatusBadge,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { RejectOvertimeDialog } from "../components/RejectOvertimeDialog";
import {
  useApproveOvertime,
  useCancelOvertime,
  useDeleteOvertime,
  useOvertime,
  useRejectOvertime,
} from "../hooks/useOvertimes";
import {
  formatOvertimeAmount,
  formatOvertimeDateTime,
  formatOvertimeHours,
  getOvertimeListTitleKey,
  getOvertimeSourceLabel,
  getOvertimeStatusLabel,
  getOvertimeStatusVariant,
  getOvertimeTypeLabel,
  isOvertimePending,
  resolveOvertimeListPath,
} from "../utils/overtime";

type ConfirmAction = "approve" | "delete" | null;
type ReasonAction = "reject" | "cancel" | null;

export function OvertimeDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const id = Number(params.id ?? 0);

  const canView = hasPermission(currentUser?.permissions, permissions.overtime.view);
  const canUpdate = hasPermission(currentUser?.permissions, permissions.overtime.update);
  const canDelete = hasPermission(currentUser?.permissions, permissions.overtime.delete);
  const canApprove = hasPermission(
    currentUser?.permissions,
    permissions.overtime.approvalApprove,
  );
  const canReject = hasPermission(
    currentUser?.permissions,
    permissions.overtime.approvalReject,
  );

  const { data, isLoading, isError, error, refetch } = useOvertime(id);

  const approveMutation = useApproveOvertime();
  const rejectMutation = useRejectOvertime();
  const cancelMutation = useCancelOvertime();
  const deleteMutation = useDeleteOvertime();

  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [reasonAction, setReasonAction] = useState<ReasonAction>(null);

  const overtime = data?.data;
  const pending = overtime ? isOvertimePending(overtime.status) : false;

  // The list this record was opened from (Pending / Unpaid / the full list),
  // carried in router state. Deep links and refreshed tabs fall back to the
  // section root, and only overtime list paths are ever accepted.
  const listPath = resolveOvertimeListPath(location.state?.from);
  const listTitle = t(getOvertimeListTitleKey(listPath));

  const backToList = () => navigate(listPath);

  function handleApproveConfirm() {
    setConfirmAction(null);
    approveMutation.mutate(id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(result.message || t("attendance.overtime.approveSuccess"));
        } else {
          showError(result.message || t("common.operationError"));
        }
      },
      onError: () => showError(t("common.operationError")),
    });
  }

  function handleDeleteConfirm() {
    setConfirmAction(null);
    deleteMutation.mutate(id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(result.message || t("attendance.overtime.deleteSuccess"));
          backToList();
        } else {
          showError(result.message || t("common.operationError"));
        }
      },
      onError: () => showError(t("common.operationError")),
    });
  }

  function handleReasonSubmit(reason: string) {
    const action = reasonAction;
    setReasonAction(null);

    if (action === "reject") {
      rejectMutation.mutate(
        { id, reason },
        {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(result.message || t("attendance.overtime.rejectSuccess"));
            } else {
              showError(result.message || t("common.operationError"));
            }
          },
          onError: () => showError(t("common.operationError")),
        },
      );
      return;
    }

    if (action === "cancel") {
      cancelMutation.mutate(
        { id, dto: reason ? { reason } : {} },
        {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(result.message || t("attendance.overtime.cancelSuccess"));
            } else {
              showError(result.message || t("common.operationError"));
            }
          },
          onError: () => showError(t("common.operationError")),
        },
      );
    }
  }

  const headerActions = (
    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
      <Button
        variant="outlined"
        size="small"
        startIcon={<ArrowBack />}
        onClick={backToList}
      >
        {t("attendance.overtime.backToList")}
      </Button>
      {pending && canUpdate && (
        <Button
          variant="outlined"
          size="small"
          onClick={() =>
            navigate(`/attendance/overtime/${id}/edit`, { state: { from: listPath } })
          }
        >
          {t("common.edit")}
        </Button>
      )}
      {pending && canApprove && (
        <Button
          variant="contained"
          size="small"
          color="success"
          onClick={() => setConfirmAction("approve")}
        >
          {t("common.approve")}
        </Button>
      )}
      {pending && canReject && (
        <Button
          variant="outlined"
          size="small"
          color="error"
          onClick={() => setReasonAction("reject")}
        >
          {t("common.reject")}
        </Button>
      )}
      {pending && canDelete && (
        <Button
          variant="outlined"
          size="small"
          color="warning"
          onClick={() => setReasonAction("cancel")}
        >
          {t("attendance.overtime.cancel")}
        </Button>
      )}
      {pending && !overtime?.isPaid && canDelete && (
        <Button
          variant="outlined"
          size="small"
          color="error"
          onClick={() => setConfirmAction("delete")}
        >
          {t("common.delete")}
        </Button>
      )}
    </Box>
  );

  if (!canView) {
    return (
      <PageShell>
        <PageHeader title={t("attendance.overtime.title")} />
        <AccessDenied />
      </PageShell>
    );
  }

  if (isLoading) {
    return (
      <PageShell width="form">
        <PageLoading />
      </PageShell>
    );
  }

  if (isError) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("attendance.overtime.title")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: listTitle, to: listPath },
            { label: t("attendance.overtime.detailSubtitle") },
          ]}
        />
        <PageError
          message={error?.message ?? t("attendance.loadError")}
          action={
            <Button size="small" onClick={() => void refetch()}>
              {t("common.retry")}
            </Button>
          }
        />
      </PageShell>
    );
  }

  if (!overtime) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("attendance.overtime.title")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: listTitle, to: listPath },
            { label: t("attendance.overtime.detailSubtitle") },
          ]}
          actions={headerActions}
        />
        <PageError message={t("attendance.overtime.notFound")} />
      </PageShell>
    );
  }

  const totalHours = Math.round((overtime.totalMinutes / 60) * 100) / 100;

  return (
    <PageShell width="form">
      <PageHeader
        title={overtime.employeeName}
        subtitle={t("attendance.overtime.detailSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: listTitle, to: listPath },
          { label: overtime.employeeName },
        ]}
        actions={headerActions}
      />

      <SectionCard
        title={t("attendance.overtime.recordInfo")}
        sx={{ mb: 3 }}
        action={<StatusBadge label={getOvertimeStatusLabel(overtime.status, t)} variant={getOvertimeStatusVariant(overtime.status)} />}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("attendance.employee")} value={overtime.employeeName} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("attendance.status")} value={getOvertimeStatusLabel(overtime.status, t)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("attendance.overtime.startDateTime")}
              value={formatOvertimeDateTime(overtime.startDateTime)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("attendance.overtime.endDateTime")}
              value={formatOvertimeDateTime(overtime.endDateTime)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("attendance.overtime.minutes")}
              value={String(overtime.totalMinutes)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("attendance.overtime.hours")} value={formatOvertimeHours(totalHours)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("attendance.reports.overtimeType")} value={getOvertimeTypeLabel(overtime.type, t)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("attendance.reports.overtimeSource")}
              value={getOvertimeSourceLabel(overtime.source, t)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("attendance.reports.overtimeRate")}
              value={`${overtime.multiplier}x`}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("attendance.overtime.hourlyRate")}
              value={formatOvertimeAmount(overtime.hourlyRate)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("attendance.reports.overtimeAmount")}
              value={formatOvertimeAmount(overtime.amount)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("attendance.reports.isPaid")}
              value={
                <Chip
                  size="small"
                  variant="outlined"
                  color={overtime.isPaid ? "success" : "default"}
                  label={overtime.isPaid ? t("common.yes") : t("common.no")}
                />
              }
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <DetailRow
              label={t("attendance.overtime.reason")}
              value={overtime.reason || "—"}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <ConfirmDialog
        open={confirmAction === "approve"}
        title={t("attendance.overtime.approveTitle")}
        message={t("attendance.overtime.approveMessage")}
        itemName={overtime.employeeName}
        confirmLabel={t("common.approve")}
        confirmColor="success"
        loading={approveMutation.isPending}
        onCancel={() => setConfirmAction(null)}
        onConfirm={handleApproveConfirm}
      />

      <ConfirmDialog
        open={confirmAction === "delete"}
        title={t("attendance.overtime.deleteTitle")}
        message={t("attendance.overtime.deleteMessage")}
        itemName={overtime.employeeName}
        confirmLabel={t("common.delete")}
        confirmColor="error"
        loading={deleteMutation.isPending}
        onCancel={() => setConfirmAction(null)}
        onConfirm={handleDeleteConfirm}
      />

      <RejectOvertimeDialog
        key={reasonAction === "reject" ? "reject-open" : "reject-closed"}
        open={reasonAction === "reject"}
        title={t("attendance.overtime.rejectTitle")}
        description={t("attendance.overtime.rejectDescription")}
        loading={rejectMutation.isPending}
        onCancel={() => setReasonAction(null)}
        onSubmit={handleReasonSubmit}
      />

      <RejectOvertimeDialog
        key={reasonAction === "cancel" ? "cancel-open" : "cancel-closed"}
        open={reasonAction === "cancel"}
        title={t("attendance.overtime.cancelTitle")}
        description={t("attendance.overtime.cancelMessage")}
        confirmLabel={t("attendance.overtime.cancel")}
        requireReason={false}
        loading={cancelMutation.isPending}
        onCancel={() => setReasonAction(null)}
        onSubmit={handleReasonSubmit}
      />
    </PageShell>
  );
}
