import { useState } from "react";

import {
  Box,
  Button,
  Divider,
  Grid,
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
import { LeaveAttachmentsSection } from "../../../components/LeaveAttachmentsSection";
import { useAuthStore } from "../../auth/store/authStore";
import { useCancelSpecialLeave } from "../hooks/useCancelSpecialLeave";
import { useSpecialLeave } from "../hooks/useSpecialLeave";
import { SpecialLeaveStatus } from "../types/specialLeave.types";
import { getStatusVariant } from "../utils/leaveUtils";

export function SpecialLeaveDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const leaveId = Number(id);

  const {
    data: leaveData,
    isLoading,
    isError,
    error,
  } = useSpecialLeave(leaveId);

  const cancelMutation = useCancelSpecialLeave();
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  const canCancel = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.specialLeaveCancel,
  );
  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.specialLeaveView,
  );

  const leave = leaveData?.data;
  const isApproved = leave?.statusId === SpecialLeaveStatus.Approved;

  const canCancelThis =
    canCancel &&
    isApproved &&
    leave &&
    leave.startDate > new Date().toISOString().split("T")[0];

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("specialLeave.detailTitle")}
          subtitle=""
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("specialLeave.title"), to: "/special-leave" },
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

  function handleCancel() {
    if (!leave) return;
    cancelMutation.mutate(leave.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("specialLeave.cancelSuccess"));
          setCancelDialogOpen(false);
        } else {
          showError(result.message || t("specialLeave.cancelError"));
        }
      },
      onError: () => showError(t("specialLeave.cancelError")),
    });
  }

  if (isLoading) return <PageLoading />;
  if (isError || !leave)
    return (
      <PageError message={error?.message ?? t("specialLeave.loadError")} />
    );

  return (
    <Box sx={{ maxWidth: 900 }}>
      <PageHeader
        title={t("specialLeave.detailTitle")}
        subtitle={leave.employeeName}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("specialLeave.title"), to: "/special-leave" },
          { label: `#${leave.id}` },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => void navigate("/special-leave")}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("common.cancel")}
            </Button>
            {canCancelThis && (
              <Button
                variant="outlined"
                color="warning"
                onClick={() => setCancelDialogOpen(true)}
                disabled={cancelMutation.isPending}
              >
                {t("specialLeave.cancelLeave")}
              </Button>
            )}
          </>
        }
      />

      <SectionCard sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            mb: 3,
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {leave.employeeName}
            </Typography>
            <StatusBadge
              label={leave.status}
              variant={getStatusVariant(leave.statusId)}
            />
          </Box>
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("specialLeave.type")} value={leave.type} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("specialLeave.totalDays")}
              value={String(leave.totalDays)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("specialLeave.startDate")}
              value={leave.startDate}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("specialLeave.endDate")}
              value={leave.endDate}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <DetailRow
              label={t("specialLeave.reason")}
              value={leave.reason || "—"}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <LeaveAttachmentsSection leaveId={leaveId} type="special" />

      {(leave.approvedByUserName || leave.rejectedByUserName) && (
        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("specialLeave.approvalInfo")}
          </Typography>
          <Grid container spacing={3}>
            {leave.approvedByUserName && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow
                  label={t("specialLeave.approvedBy")}
                  value={leave.approvedByUserName}
                />
              </Grid>
            )}
            {leave.approvedOn && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow
                  label={t("specialLeave.approvedOn")}
                  value={new Date(leave.approvedOn).toLocaleString()}
                />
              </Grid>
            )}
            {leave.rejectedByUserName && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow
                  label={t("specialLeave.rejectedBy")}
                  value={leave.rejectedByUserName}
                />
              </Grid>
            )}
            {leave.rejectedOn && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow
                  label={t("specialLeave.rejectedOn")}
                  value={new Date(leave.rejectedOn).toLocaleString()}
                />
              </Grid>
            )}
            {leave.rejectionReason && (
              <Grid size={{ xs: 12 }}>
                <DetailRow
                  label={t("specialLeave.rejectionReason")}
                  value={leave.rejectionReason}
                />
              </Grid>
            )}
          </Grid>
        </SectionCard>
      )}

      <ConfirmDialog
        open={cancelDialogOpen}
        title={t("specialLeave.cancelTitle")}
        message={t("specialLeave.cancelConfirm")}
        confirmLabel={t("specialLeave.cancelLeave")}
        confirmColor="warning"
        loading={cancelMutation.isPending}
        onConfirm={handleCancel}
        onCancel={() => setCancelDialogOpen(false)}
      />
    </Box>
  );
}
