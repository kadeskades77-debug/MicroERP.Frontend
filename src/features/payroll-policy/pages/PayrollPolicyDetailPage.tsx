import { useState } from "react";

import { Button, Grid } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatNumber, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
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
import { useDeletePayrollPolicy } from "../hooks/useDeletePayrollPolicy";
import { usePayrollPolicy } from "../hooks/usePayrollPolicy";
import { getCalculationTypeLabel } from "../types/payrollPolicy.types";

export function PayrollPolicyDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const policyId = Number(id);

  const { data, isLoading, isError, error } = usePayrollPolicy(policyId);
  const deleteMutation = useDeletePayrollPolicy();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.payrollPolicy.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.payrollPolicy.delete,
  );

  const policy = data?.data;

  function handleDelete() {
    if (!policy) return;

    deleteMutation.mutate(policy.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("payrollPolicy.deleteSuccess"));
          setDeleteDialogOpen(false);
          void navigate("/payroll-policies");
        } else {
          showError(result.message || t("payrollPolicy.deleteError"));
        }
      },
      onError: (mutationError) => {
        showError(
          getApiErrorMessage(mutationError, t("payrollPolicy.deleteError")),
        );
      },
    });
  }

  if (isLoading) return <PageLoading />;

  if (isError || !policy) {
    return (
      <PageShell width="detail">
        <PageHeader
          title={t("payrollPolicy.detailTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payrollPolicy.title"), to: "/payroll-policies" },
            { label: `#${policyId}` },
          ]}
        />
        <PageError
          message={getApiErrorMessage(error, t("payrollPolicy.loadError"))}
        />
      </PageShell>
    );
  }

  return (
    <PageShell width="detail">
      <PageHeader
        title={t("payrollPolicy.detailTitle")}
        subtitle={policy.name}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payrollPolicy.title"), to: "/payroll-policies" },
          { label: `#${policy.id}` },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => void navigate("/payroll-policies")}
              sx={{ color: "text.secondary" }}
            >
              {t("payrollPolicy.back")}
            </Button>
            {canUpdate && (
              <Button
                variant="contained"
                onClick={() =>
                  void navigate(`/payroll-policies/${policy.id}/edit`)
                }
              >
                {t("payrollPolicy.edit")}
              </Button>
            )}
            {canDelete && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => setDeleteDialogOpen(true)}
              >
                {t("payrollPolicy.delete")}
              </Button>
            )}
          </>
        }
      />

      <SectionCard title={t("payrollPolicy.details")} sx={{ mb: 3 }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("payrollPolicy.id")} value={`#${policy.id}`} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("payrollPolicy.name")} value={policy.name} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("payrollPolicy.workingDays")}
              value={formatNumber(policy.workingDays)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("payrollPolicy.workingMinutesPerDay")}
              value={formatNumber(policy.workingMinutesPerDay)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("payrollPolicy.monthlyFreeMinutes")}
              value={formatNumber(policy.monthlyFreeMinutes)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("payrollPolicy.absentDeductionFactor")}
              value={formatNumber(policy.absentDeductionFactor)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("payrollPolicy.isDefault")}
              value={
                <StatusBadge
                  label={
                    policy.isDefault
                      ? t("payrollPolicy.default")
                      : t("payrollPolicy.notDefault")
                  }
                  variant={policy.isDefault ? "warning" : "default"}
                />
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("payrollPolicy.isActive")}
              value={
                <StatusBadge
                  label={
                    policy.isActive
                      ? t("payrollPolicy.active")
                      : t("payrollPolicy.inactive")
                  }
                  variant={policy.isActive ? "active" : "default"}
                />
              }
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard
        title={t("payrollPolicy.partialAttendanceSection")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("payrollPolicy.enablePartialAttendanceDeduction")}
              value={
                <StatusBadge
                  label={
                    policy.enablePartialAttendanceDeduction
                      ? t("payrollPolicy.yes")
                      : t("payrollPolicy.no")
                  }
                  variant={
                    policy.enablePartialAttendanceDeduction
                      ? "info"
                      : "default"
                  }
                />
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("payrollPolicy.partialAttendanceCalculationType")}
              value={getCalculationTypeLabel(
                policy.partialAttendanceCalculationType,
                t,
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("payrollPolicy.partialAttendanceTypeId")}
              value={formatNumber(policy.partialAttendanceCalculationTypeId)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("payrollPolicy.partialAttendanceTypeName")}
              value={policy.partialAttendanceCalculationTypeName || "-"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("payrollPolicy.partialAttendanceWithPermissionPercentage")}
              value={formatNumber(
                policy.partialAttendanceWithPermissionPercentage,
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t(
                "payrollPolicy.partialAttendanceWithoutPermissionPercentage",
              )}
              value={formatNumber(
                policy.partialAttendanceWithoutPermissionPercentage,
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t(
                "payrollPolicy.partialAttendanceWithPermissionDeductionFactor",
              )}
              value={formatNumber(
                policy.partialAttendanceWithPermissionDeductionFactor,
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t(
                "payrollPolicy.partialAttendanceWithoutPermissionDeductionFactor",
              )}
              value={formatNumber(
                policy.partialAttendanceWithoutPermissionDeductionFactor,
              )}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("payrollPolicy.deleteConfirmTitle")}
        message={t("payrollPolicy.deleteConfirmMessage")}
        itemName={policy.name}
        confirmLabel={t("payrollPolicy.delete")}
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </PageShell>
  );
}
