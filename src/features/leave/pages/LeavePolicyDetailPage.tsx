import { Button, Grid } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { AccessDenied, DetailRow, PageError, PageHeader, PageShell, PageLoading, SectionCard, StatusBadge } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { isLeavePolicyNotFound, isValidPolicyId } from "../api/leavePolicyApi";
import { useLeavePolicy } from "../hooks/useLeavePolicies";
import { LeaveType } from "../types/leave.types";
import { getLeavePolicyErrorMessage } from "../utils/leavePolicyError";
import { getLeaveTypeLabel } from "../utils/leaveUtils";

export function LeavePolicyDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuthStore();

  const policyId = Number(id);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.leavePolicy.view,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.leavePolicy.update,
  );

  const { data, isLoading, isError, error, refetch } = useLeavePolicy(
    policyId,
    { enabled: canView },
  );

  const policy = data?.data;

  const invalidId = !isValidPolicyId(policyId);
  const notFoundError = isError && isLeavePolicyNotFound(error);

  if (!canView) {
    return (
      <PageShell width="detail">
        <PageHeader
          title={t("leavePolicy.detailsTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leavePolicy.title"), to: "/leave-policies" },
            { label: t("leavePolicy.detailsTitle") },
          ]}
        />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  if (invalidId) {
    return (
      <PageError
        message={t("leavePolicy.invalidId")}
        action={
          <Button
            variant="contained"
            onClick={() => void navigate("/leave-policies")}
          >
            {t("common.back")}
          </Button>
        }
      />
    );
  }

  if (isLoading) return <PageLoading />;

  if (notFoundError) {
    return (
      <PageShell width="detail">
        <PageHeader
          title={t("leavePolicy.detailsTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leavePolicy.title"), to: "/leave-policies" },
            { label: t("leavePolicy.detailsTitle") },
          ]}
        />
        <PageError
          message={t("leavePolicy.notFound")}
          action={
            <Button
              variant="contained"
              onClick={() => void navigate("/leave-policies")}
            >
              {t("common.back")}
            </Button>
          }
        />
      </PageShell>
    );
  }

  if (isError || !policy)
    return (
      <PageShell width="detail">
        <PageHeader
          title={t("leavePolicy.detailsTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leavePolicy.title"), to: "/leave-policies" },
            { label: t("leavePolicy.detailsTitle") },
          ]}
        />
        <PageError
          message={getLeavePolicyErrorMessage(
            error,
            "leavePolicy.loadDetailError",
            t,
          )}
          action={
            <>
              <Button
                variant="contained"
                onClick={() => void navigate("/leave-policies")}
              >
                {t("common.back")}
              </Button>
              <Button
                variant="outlined"
                onClick={() => void refetch()}
                sx={{ ml: 1 }}
              >
                {t("common.retry")}
              </Button>
            </>
          }
        />
      </PageShell>
    );

  const isAnnualOrSick =
    policy.leaveType === LeaveType.Annual ||
    policy.leaveType === LeaveType.Sick;
  const isEmergency = policy.leaveType === LeaveType.Emergency;
  const isUnpaid = policy.leaveType === LeaveType.Unpaid;
  const isSpecial = !isAnnualOrSick && !isEmergency && !isUnpaid;

  return (
    <PageShell width="detail">
      <PageHeader
        title={t("leavePolicy.detailsTitle")}
        subtitle={getLeaveTypeLabel(policy.leaveTypeId, t)}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("leavePolicy.title"), to: "/leave-policies" },
          { label: t("leavePolicy.detailsTitle") },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => void navigate("/leave-policies")}
              sx={{ color: "text.secondary" }}
            >
              {t("common.back")}
            </Button>
            {canUpdate && (
              <Button
                variant="contained"
                onClick={() => void navigate(`/leave-policies/${policy.id}/edit`)}
              >
                {t("leavePolicy.edit")}
              </Button>
            )}
          </>
        }
      />

      <SectionCard sx={{ mb: 3 }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("leavePolicy.leaveType")} value={getLeaveTypeLabel(policy.leaveTypeId, t)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("leavePolicy.status")}
              value={
                <StatusBadge
                  label={
                    policy.isActive
                      ? t("leavePolicy.active")
                      : t("leavePolicy.inactive")
                  }
                  variant={policy.isActive ? "active" : "default"}
                />
              }
            />
          </Grid>
        </Grid>
      </SectionCard>

      {(isAnnualOrSick || isEmergency || isSpecial) && (
        <SectionCard sx={{ mb: 3 }}>
          <Grid container spacing={3}>
            {isAnnualOrSick && (
              <>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <DetailRow
                    label={t("leavePolicy.daysPerMonth")}
                    value={String(policy.daysPerMonth)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <DetailRow
                    label={t("leavePolicy.maxDaysPerYear")}
                    value={String(policy.maximumDaysPerYear)}
                  />
                </Grid>
              </>
            )}
            {isEmergency && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow
                  label={t("leavePolicy.maxDaysPerYear")}
                  value={String(policy.maximumDaysPerYear)}
                />
              </Grid>
            )}
            {isSpecial && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow
                  label={t("leavePolicy.maximumDaysPerRequestLabel")}
                  value={String(policy.maximumDaysPerRequest)}
                />
              </Grid>
            )}
          </Grid>
        </SectionCard>
      )}

      <SectionCard sx={{ mb: 3 }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("leavePolicy.requiresBalance")}
              value={
                <StatusBadge
                  label={
                    policy.requiresBalance
                      ? t("common.yes")
                      : t("common.no")
                  }
                  variant={policy.requiresBalance ? "active" : "default"}
                />
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("leavePolicy.allowNegativeBalance")}
              value={
                <StatusBadge
                  label={
                    policy.allowNegativeBalance
                      ? t("common.yes")
                      : t("common.no")
                  }
                  variant={policy.allowNegativeBalance ? "active" : "default"}
                />
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("leavePolicy.maxNegativeDays")}
              value={
                policy.allowNegativeBalance
                  ? String(policy.maxNegativeDays)
                  : "—"
              }
            />
          </Grid>
        </Grid>
      </SectionCard>
    </PageShell>
  );
}
