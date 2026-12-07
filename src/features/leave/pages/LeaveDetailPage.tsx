import { useState } from "react";

import CheckCircle from "@mui/icons-material/CheckCircle";
import Cancel from "@mui/icons-material/Cancel";
import Pending from "@mui/icons-material/Pending";
import EventBusy from "@mui/icons-material/EventBusy";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Grid,
  Tooltip,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDateTime, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, ConfirmDialog, DetailRow, PageError, PageHeader, PageShell, PageLoading, SectionCard, StatusBadge } from "../../../components";
import { LeaveAttachmentsSection } from "../../../components/LeaveAttachmentsSection";
import { useAuthStore } from "../../auth/store/authStore";
import { useApproveLeave } from "../hooks/useApproveLeave";
import { useCancelLeave } from "../hooks/useCancelLeave";
import { useCurrentUserEmployeeId } from "../hooks/useCurrentUserEmployeeId";
import { useEmployeeLeaveBalance } from "../hooks/useEmployeeLeaveBalance";
import { useLeave } from "../hooks/useLeave";
import { useRejectLeave } from "../hooks/useRejectLeave";
import { RejectLeaveDialog } from "../components/RejectLeaveDialog";
import { LEAVE_STATUS_KEYS } from "../constants/leaveConstants";
import { LeaveStatus, LeaveType } from "../types/leave.types";
import type { LeaveBalanceDto } from "../types/leave.types";
import { getStatusVariant } from "../utils/leaveUtils";

type BlockReasonKey = "leave.periodEnded" | "leave.periodStarted";

/**
 * Date-only guard shared with the backend approval rule: a Pending leave
 * cannot be approved once its period has started (StartDate < today) or
 * ended (EndDate < today). Compares yyyy-MM-dd strings so local time
 * zones cannot shift the result; returns which explanation to show.
 */
function getBlockReasonKey(
  startDate: string,
  endDate: string,
  todayIso: string,
): BlockReasonKey | null {
  if (startDate >= todayIso && endDate >= todayIso) return null;
  return endDate < todayIso ? "leave.periodEnded" : "leave.periodStarted";
}

function getStatusIcon(statusId: number) {
  if (statusId === LeaveStatus.Approved)
    return <CheckCircle fontSize="small" />;
  if (statusId === LeaveStatus.Pending)
    return <Pending fontSize="small" />;
  if (statusId === LeaveStatus.Rejected)
    return <Cancel fontSize="small" />;
  return <EventBusy fontSize="small" />;
}

export function LeaveDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const leaveId = Number(id);

  // UTC date-only string — same convention as the backend's
  // DateOnly.FromDateTime(DateTime.UtcNow) comparison.
  const todayIso = new Date().toISOString().split("T")[0];

  const { data: leaveData, isLoading, isError, error } = useLeave(leaveId);
  const { data: myEmployeeId } = useCurrentUserEmployeeId();

  const approveMutation = useApproveLeave();
  const rejectMutation = useRejectLeave();
  const cancelMutation = useCancelLeave();

  const leave = leaveData?.data;
  const isPending = leave?.statusId === LeaveStatus.Pending;
  const isApproved = leave?.statusId === LeaveStatus.Approved;

  // Pending requests whose period has started or ended cannot be
  // approved (mirrors the backend ApproveAsync date guard).
  const blockReasonKey =
    leave && isPending
      ? getBlockReasonKey(leave.startDate, leave.endDate, todayIso)
      : null;
  const cannotApprove = blockReasonKey !== null;

  const balanceYear = leave
    ? new Date(leave.startDate).getFullYear()
    : new Date().getFullYear();
  const { data: balanceData, isLoading: balanceLoading } =
    useEmployeeLeaveBalance(
      isPending && leave ? leave.employeeId : 0,
      balanceYear,
    );

  const balances = balanceData?.data ?? [];

  const relevantTypeIds = isPending && leave
    ? leave.leaveTypeId === LeaveType.Sick
      ? [LeaveType.Sick, LeaveType.Emergency, LeaveType.Annual]
      : [leave.leaveTypeId]
    : [];
  const relevantBalances = balances.filter((b: LeaveBalanceDto) =>
    relevantTypeIds.includes(b.leaveTypeId),
  );

  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  const canApprove = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.approvalApprove,
  );
  const canReject = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.approvalReject,
  );
  const canCancel = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.cancel,
  );
  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.view,
  );

  if (!canView) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("leave.detailTitle")}
          subtitle=""
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leave.title"), to: "/leave-requests" },
            { label: t("common.accessDenied") },
          ]}
        />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  const canApproveThis =
    canApprove &&
    isPending &&
    leave &&
    leave.employeeId !== myEmployeeId;
  const canRejectThis =
    canReject &&
    isPending &&
    leave &&
    leave.employeeId !== myEmployeeId;
  const canCancelThis =
    canCancel &&
    isApproved &&
    leave &&
    leave.startDate > todayIso;

  function handleApprove() {
    if (!leave) return;
    approveMutation.mutate(leave.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("leave.approveSuccess"));
        } else {
          showError(result.message || t("leave.approveError"));
        }
      },
      onError: () => showError(t("leave.approveError")),
    });
  }

  function handleReject(reason: string) {
    if (!leave) return;
    rejectMutation.mutate(
      { id: leave.id, data: { rejectionReason: reason } },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("leave.rejectSuccess"));
            setRejectDialogOpen(false);
          } else {
            showError(result.message || t("leave.rejectError"));
          }
        },
        onError: () => showError(t("leave.rejectError")),
      },
    );
  }

  function handleCancel() {
    if (!leave) return;
    cancelMutation.mutate(
      { employeeId: leave.employeeId, id: leave.id },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("leave.cancelSuccess"));
            setCancelDialogOpen(false);
          } else {
            showError(result.message || t("leave.cancelError"));
          }
        },
        onError: () => showError(t("leave.cancelError")),
      },
    );
  }

  if (isLoading) return <PageLoading />;
  if (isError || !leave)
    return <PageError message={error?.message ?? t("leave.loadError")} />;

  return (
    <PageShell width="form">
      <PageHeader
        title={t("leave.detailTitle")}
        subtitle={leave.employeeName}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("leave.title"), to: "/leave-requests" },
          { label: `#${leave.id}` },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => void navigate("/leave-requests")}
              sx={{ color: "text.secondary" }}
            >
              {t("common.cancel")}
            </Button>
            {canApproveThis && (
              <Tooltip
                title={blockReasonKey ? t(blockReasonKey) : ""}
              >
                <Box component="span" sx={{ display: "inline-flex" }}>
                  <Button
                    variant="contained"
                    color="success"
                    onClick={handleApprove}
                    disabled={approveMutation.isPending || cannotApprove}
                    startIcon={
                      approveMutation.isPending ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <CheckCircle />
                      )
                    }
                  >
                    {t("leave.approve")}
                  </Button>
                </Box>
              </Tooltip>
            )}
            {canRejectThis && (
              <Button
                variant="contained"
                color="error"
                onClick={() => setRejectDialogOpen(true)}
                disabled={rejectMutation.isPending}
                startIcon={<Cancel />}
              >
                {t("leave.reject")}
              </Button>
            )}
            {canCancelThis && (
              <Button
                variant="outlined"
                color="warning"
                onClick={() => setCancelDialogOpen(true)}
                disabled={cancelMutation.isPending}
              >
                {t("leave.cancel")}
              </Button>
            )}
          </>
        }
      />

      {leave.hasWarning && leave.warningMessage && (
        <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
          {leave.warningMessage}
        </Alert>
      )}

      {blockReasonKey && (
        <Alert
          severity="warning"
          variant="outlined"
          sx={{ mb: 3, borderRadius: 2 }}
        >
          {t(blockReasonKey)}
        </Alert>
      )}

      <SectionCard sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            mb: 3,
          }}
        >
          <Box sx={{ color: "text.secondary" }}>{getStatusIcon(leave.statusId)}</Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {leave.employeeName}
            </Typography>
            <Box
              sx={{
                display: "flex",
                gap: 1,
                flexWrap: "wrap",
                alignItems: "center",
                mt: 0.5,
              }}
            >
              <StatusBadge
                label={t(LEAVE_STATUS_KEYS[leave.statusId] ?? leave.status)}
                variant={getStatusVariant(leave.statusId)}
              />
              {cannotApprove && (
                <StatusBadge
                  label={t("leave.cannotApprove")}
                  variant="danger"
                />
              )}
            </Box>
          </Box>
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("leave.leaveType")} value={leave.leaveType} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("leave.totalDays")} value={String(leave.totalDays)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("leave.startDate")} value={leave.startDate} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("leave.endDate")} value={leave.endDate} />
          </Grid>
          {leave.sickDays > 0 && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <DetailRow label={t("leave.sickDays")} value={String(leave.sickDays)} />
            </Grid>
          )}
          {leave.emergencyDays > 0 && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <DetailRow
                label={t("leave.emergencyDays")}
                value={String(leave.emergencyDays)}
              />
            </Grid>
          )}
          {leave.unpaidDays > 0 && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <DetailRow
                label={t("leave.unpaidDays")}
                value={String(leave.unpaidDays)}
              />
            </Grid>
          )}
          <Grid size={{ xs: 12 }}>
            <DetailRow
              label={t("leave.reason")}
              value={leave.reason || "—"}
            />
          </Grid>
        </Grid>
      </SectionCard>

      {isPending && (
        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("leave.balanceBeforeApproval")}
          </Typography>
          {balanceLoading ? (
            <Box sx={{ display: "flex", gap: 1.5 }}>
              {[1, 2, 3].map((i) => (
                <Box
                  key={i}
                  sx={{
                    flex: 1,
                    height: 64,
                    borderRadius: 1.5,
                    bgcolor: "action.hover",
                    opacity: 0.5,
                  }}
                />
              ))}
            </Box>
          ) : relevantBalances.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              {t("leave.noBalance")}
            </Typography>
          ) : (
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
              {relevantBalances.map((balance: LeaveBalanceDto) => (
                <Box
                  key={balance.id}
                  sx={{
                    flex: "1 1 200px",
                    p: 2,
                    borderRadius: 1.5,
                    border: 1,
                    borderColor: "divider",
                    bgcolor: "background.paper",
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 1.5 }}>
                    {balance.leaveType}
                  </Typography>
                  <Box sx={{ display: "flex", gap: 3 }}>
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary", display: "block" }}
                      >
                        {t("employee.leave.totalBalanceDays")}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}
                      >
                        {balance.totalDays}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary", display: "block" }}
                      >
                        {t("employee.leave.usedDays")}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}
                      >
                        {balance.usedDays}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary", display: "block" }}
                      >
                        {t("employee.leave.remainingDays")}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          fontVariantNumeric: "tabular-nums",
                          color: balance.remainingDays > 0 ? "success.main" : "error.main",
                        }}
                      >
                        {balance.remainingDays}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </SectionCard>
      )}

      <LeaveAttachmentsSection leaveId={leaveId} type="regular" />

      {(leave.rejectionReason ||
        leave.approvedByUserName ||
        leave.rejectedByUserName) && (
        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("leave.workflowInfo")}
          </Typography>
          <Grid container spacing={3}>
            {leave.approvedByUserName && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow
                  label={t("leave.approvedBy")}
                  value={leave.approvedByUserName}
                />
              </Grid>
            )}
            {leave.approvedOn && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow
                  label={t("leave.approvedOn")}
                  value={formatDateTime(leave.approvedOn)}
                />
              </Grid>
            )}
            {leave.rejectedByUserName && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow
                  label={t("leave.rejectedBy")}
                  value={leave.rejectedByUserName}
                />
              </Grid>
            )}
            {leave.rejectedOn && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow
                  label={t("leave.rejectedOn")}
                  value={formatDateTime(leave.rejectedOn)}
                />
              </Grid>
            )}
            {leave.rejectionReason && (
              <Grid size={{ xs: 12 }}>
                <DetailRow
                  label={t("leave.rejectionReason")}
                  value={leave.rejectionReason}
                />
              </Grid>
            )}
          </Grid>
        </SectionCard>
      )}

      <RejectLeaveDialog
        open={rejectDialogOpen}
        onConfirm={handleReject}
        onCancel={() => setRejectDialogOpen(false)}
        loading={rejectMutation.isPending}
      />

      <ConfirmDialog
        open={cancelDialogOpen}
        title={t("leave.cancelTitle")}
        message={t("leave.cancelConfirm")}
        confirmLabel={t("leave.cancel")}
        confirmColor="warning"
        loading={cancelMutation.isPending}
        onConfirm={handleCancel}
        onCancel={() => setCancelDialogOpen(false)}
      />
    </PageShell>
  );
}
