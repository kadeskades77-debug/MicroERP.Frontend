import { useState } from "react";

import { Button, Grid } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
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
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { useDeleteOvertimePolicy } from "../hooks/useDeleteOvertimePolicy";
import { useOvertimePolicy } from "../hooks/useOvertimePolicy";

export function OvertimePolicyDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const policyId = Number(id);

  const { data, isLoading, isError, error } = useOvertimePolicy(policyId);
  const deleteMutation = useDeleteOvertimePolicy();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.overtimePolicy.view,
  );
  const canEdit = hasPermission(
    currentUser?.permissions,
    permissions.overtimePolicy.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.overtimePolicy.delete,
  );

  const policy = data?.data;

  function handleDelete() {
    if (!policy) return;
    deleteMutation.mutate(policy.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("overtimePolicy.deleteSuccess"));
          setDeleteDialogOpen(false);
          void navigate("/overtime-policies");
        } else {
          showError(result.message || t("overtimePolicy.deleteError"));
        }
      },
      onError: (mutationError) => {
        showError(
          getApiErrorMessage(mutationError, t("overtimePolicy.deleteError")),
        );
      },
    });
  }

  if (!canView) {
    return (
      <PageShell width="detail">
        <PageHeader
          title={t("overtimePolicy.details")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("overtimePolicy.title"), to: "/overtime-policies" },
            { label: t("overtimePolicy.details") },
          ]}
        />
        <SectionCard>
          <AccessDenied />
        </SectionCard>
      </PageShell>
    );
  }

  if (isLoading) return <PageLoading />;

  if (isError || !policy) {
    return (
      <PageError
        message={getApiErrorMessage(error, t("overtimePolicy.loadError"))}
        action={
          <Button
            variant="contained"
            onClick={() => void navigate("/overtime-policies")}
          >
            {t("overtimePolicy.back")}
          </Button>
        }
      />
    );
  }

  return (
    <PageShell width="detail">
      <PageHeader
        title={t("overtimePolicy.details")}
        subtitle={policy.name}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("overtimePolicy.title"), to: "/overtime-policies" },
          { label: `#${policy.id}` },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => void navigate("/overtime-policies")}
              sx={{ color: "text.secondary" }}
            >
              {t("overtimePolicy.back")}
            </Button>
            {canEdit && (
              <Button
                variant="contained"
                onClick={() =>
                  void navigate(`/overtime-policies/${policy.id}/edit`)
                }
              >
                {t("overtimePolicy.edit")}
              </Button>
            )}
            {canDelete && (
              <Button
                variant="outlined"
                color="error"
                disabled={policy.isDefault}
                onClick={() => setDeleteDialogOpen(true)}
              >
                {t("overtimePolicy.delete")}
              </Button>
            )}
          </>
        }
      />

      <SectionCard title={t("overtimePolicy.details")} sx={{ mb: 3 }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("overtimePolicy.name")} value={policy.name} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("overtimePolicy.isDefault")}
              value={
                <StatusBadge
                  label={
                    policy.isDefault
                      ? t("overtimePolicy.default")
                      : t("overtimePolicy.notDefault")
                  }
                  variant={policy.isDefault ? "warning" : "default"}
                />
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("overtimePolicy.isActive")}
              value={
                <StatusBadge
                  label={
                    policy.isActive
                      ? t("overtimePolicy.active")
                      : t("overtimePolicy.inactive")
                  }
                  variant={policy.isActive ? "active" : "default"}
                />
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("overtimePolicy.requireApproval")}
              value={
                <StatusBadge
                  label={
                    policy.requireApproval
                      ? t("overtimePolicy.yes")
                      : t("overtimePolicy.no")
                  }
                  variant={policy.requireApproval ? "info" : "default"}
                />
              }
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard
        title={t("overtimePolicy.multipliersSection")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("overtimePolicy.normalMultiplier")}
              value={String(policy.normalMultiplier)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("overtimePolicy.weekendMultiplier")}
              value={String(policy.weekendMultiplier)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("overtimePolicy.holidayMultiplier")}
              value={String(policy.holidayMultiplier)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("overtimePolicy.minimumWeekendHolidayWorkMinutes")}
              value={String(policy.minimumWeekendHolidayWorkMinutes)}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard title={t("overtimePolicy.hoursSection")} sx={{ mb: 3 }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("overtimePolicy.workingHoursPerDay")}
              value={String(policy.workingHoursPerDay)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("overtimePolicy.maxHoursPerDay")}
              value={String(policy.maxHoursPerDay)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("overtimePolicy.minimumNormalOvertimeMinutes")}
              value={String(policy.minimumNormalOvertimeMinutes)}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("overtimePolicy.deleteConfirmTitle")}
        message={t("overtimePolicy.deleteConfirmMessage")}
        itemName={policy.name}
        confirmLabel={t("overtimePolicy.delete")}
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </PageShell>
  );
}
