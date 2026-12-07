import { Box, Button, Grid, Typography } from "@mui/material";
import { isAxiosError } from "axios";
import { useState } from "react";

import {
  hasPermission,
  permissions,
  useHasPermission,
} from "../../../app/authorization";
import { formatNumber, useTranslation } from "../../../app/i18n";
import { AccessDenied, DetailRow, EmptyState, PageError, PageHeader, PageLoading, PageShell, SectionCard } from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { getEmployeeStatusLabel } from "../../employee/utils/employeeStatus";
import { MyEmployeeBankAccountsSection } from "../../employee-bank-accounts/pages/MyEmployeeBankAccountsSection";
import { ChangePasswordDialog } from "../components/ChangePasswordDialog";
import { MyProfilePhoto } from "../components/MyProfilePhoto";
import { useMyProfile } from "../hooks/useMyProfile";

export function MyProfilePage() {
  const { t } = useTranslation();
  const canView = useHasPermission(
    permissions.profile.viewProfile,
  );
  const { currentUser } = useAuthStore();
  const canChangePassword = hasPermission(
    currentUser?.permissions,
    permissions.profile.changePassword,
  );
  const [changePasswordOpen, setChangePasswordOpen] =
    useState(false);

  const { data, isLoading, isError, error } = useMyProfile();

  if (!canView) {
    return (
      <PageShell width="detail">
        <PageHeader
          title={t("myProfile.title")}
          subtitle={t("myProfile.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("myProfile.title") },
          ]}
        />
        <SectionCard>
          <AccessDenied />
        </SectionCard>
      </PageShell>
    );
  }

  const notFound =
    isError &&
    isAxiosError(error) &&
    error.response?.status === 404;

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError && !notFound) {
    return (
      <PageError
        message={getApiErrorMessage(
          error,
          t("myProfile.loadError"),
        )}
      />
    );
  }

  if (notFound) {
    return (
      <PageShell width="detail">
        <PageHeader
          title={t("myProfile.title")}
          subtitle={t("myProfile.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("myProfile.title") },
          ]}
        />
        <SectionCard>
          <EmptyState
            title={t("myProfile.notFoundTitle")}
            description={t("myProfile.notFoundDescription")}
          />
        </SectionCard>
      </PageShell>
    );
  }

  if (!data) {
    return <PageError message={t("myProfile.loadError")} />;
  }

  const employee = data;

  return (
    <PageShell width="detail">
      <PageHeader
        title={t("myProfile.title")}
        subtitle={t("myProfile.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("myProfile.title") },
        ]}
      />

      <SectionCard sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 3,
            flexWrap: "wrap",
          }}
        >
          <MyProfilePhoto fullName={employee.fullName} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="h5"
              sx={{ fontWeight: 700, mb: 0.5 }}
            >
              {employee.fullName}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                wordBreak: "break-word",
              }}
            >
              @{employee.userName} — {employee.email ?? "—"}
            </Typography>
          </Box>
          {canChangePassword && (
            <Box sx={{ alignSelf: "flex-start" }}>
              <Button
                variant="outlined"
                onClick={() => setChangePasswordOpen(true)}
              >
                {t("myProfile.changePassword")}
              </Button>
            </Box>
          )}
        </Box>
      </SectionCard>

      {canChangePassword && (
        <ChangePasswordDialog
          open={changePasswordOpen}
          onClose={() => setChangePasswordOpen(false)}
        />
      )}

      <SectionCard
        title={t("myProfile.employmentTitle")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <DetailRow
              label={t("myProfile.employeeId")}
              value={String(employee.id)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <DetailRow
              label={t("employee.department")}
              value={employee.departmentName}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <DetailRow
              label={t("employee.positionName")}
              value={
                employee.positionName ??
                t("employee.noPosition")
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <DetailRow
              label={t("employee.currentWorkSchedule")}
              value={
                employee.workScheduleName ??
                t("employee.noWorkSchedule")
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <DetailRow
              label={t("employee.status")}
              value={getEmployeeStatusLabel(
                employee.status,
                t,
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <DetailRow
              label={t("employee.salary")}
              value={formatNumber(employee.salary)}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <Box sx={{ mb: 3 }}>
        <MyEmployeeBankAccountsSection />
      </Box>
    </PageShell>
  );
}
