import { Box, Button, Grid, Typography } from "@mui/material";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  ConfirmDialog,
  DetailRow,
  PageError,
  PageLoading,
  SectionCard,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { RecruitmentAccessDenied, RecruitmentStatusBadge } from "../components";
import {
  useCloseJobVacancy,
  useDeleteJobVacancy,
  useJobVacancy,
  usePublishJobVacancy,
} from "../hooks/useVacancies";
import { VacancyStatus } from "../types/recruitment.enums";
import {
  formatRecruitmentCurrency,
  formatRecruitmentDate,
} from "../utils/format";

type ConfirmAction = "delete" | "publish" | "close" | null;

export function VacancyDetailPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const vacancyId = Number(id);
  const { currentUser } = useAuthStore();
  const { showSuccess, showError } = useSnackbar();
  const { data, isLoading, isError, error } = useJobVacancy(vacancyId);
  const { data: employeeLookupData } = useEmployeeLookup();

  const deleteVacancy = useDeleteJobVacancy();
  const publishVacancy = usePublishJobVacancy();
  const closeVacancy = useCloseJobVacancy();

  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobVacancy.view,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobVacancy.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobVacancy.delete,
  );
  const canPublish = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobVacancy.publish,
  );
  const canClose = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobVacancy.close,
  );

  const breadcrumbs = [
    { label: t("common.home"), to: "/dashboard" },
    { label: t("recruitment.vacancies.title"), to: "/recruitment/vacancies" },
    { label: id ?? t("recruitment.common.details") },
  ];

  if (!canView) {
    return (
      <RecruitmentAccessDenied
        title={t("recruitment.vacancies.detailsTitle")}
        breadcrumbs={breadcrumbs}
      />
    );
  }

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !data?.data) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageError message={error?.message ?? t("recruitment.common.loadError")} />
      </Box>
    );
  }

  const vacancy = data.data;
  const isEditable =
    vacancy.status !== VacancyStatus.Closed &&
    vacancy.status !== VacancyStatus.Cancelled;
  const canDeleteCurrent =
    vacancy.status !== VacancyStatus.Published &&
    vacancy.status !== VacancyStatus.OnHold;
  const canPublishCurrent =
    vacancy.status === VacancyStatus.Draft ||
    vacancy.status === VacancyStatus.OnHold ||
    vacancy.status === VacancyStatus.Closed;
  const canCloseCurrent =
    vacancy.status === VacancyStatus.Published ||
    vacancy.status === VacancyStatus.OnHold;

  const employeeOptions = employeeLookupData?.data ?? [];
  const employeeName = (employeeId: number | null): string => {
    if (employeeId == null) return "—";
    const match = employeeOptions.find(
      (option) => Number(option.value) === employeeId,
    );
    return match?.text ?? String(employeeId);
  };

  const title = language === "ar" ? vacancy.titleAr : vacancy.titleEn;

  function runAction() {
    if (!confirmAction) return;

    const mutation =
      confirmAction === "delete"
        ? deleteVacancy
        : confirmAction === "publish"
          ? publishVacancy
          : closeVacancy;

    const successKey =
      confirmAction === "delete"
        ? "recruitment.common.deleteSuccess"
        : confirmAction === "publish"
          ? "recruitment.vacancies.publishSuccess"
          : "recruitment.vacancies.closeSuccess";
    const errorKey =
      confirmAction === "delete"
        ? "recruitment.common.deleteError"
        : confirmAction === "publish"
          ? "recruitment.vacancies.publishError"
          : "recruitment.vacancies.closeError";

    mutation.mutate(vacancyId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t(successKey));
          if (confirmAction === "delete") {
            navigate("/recruitment/vacancies");
          }
        } else {
          showError(result.message || t(errorKey));
        }
        setConfirmAction(null);
      },
      onError: () => {
        showError(t(errorKey));
        setConfirmAction(null);
      },
    });
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 2,
          flexWrap: "wrap",
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
            {vacancy.code}
          </Typography>
        </Box>
        <Box
          sx={{
            display: "flex",
            gap: 1,
            flexWrap: "wrap",
            marginInlineStart: "auto",
          }}
        >
          <Button
            variant="outlined"
            onClick={() => navigate("/recruitment/vacancies")}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("recruitment.common.backToList")}
          </Button>
          {canUpdate && isEditable && (
            <Button
              variant="outlined"
              onClick={() => navigate(`/recruitment/vacancies/${vacancyId}/edit`)}
            >
              {t("recruitment.common.edit")}
            </Button>
          )}
          {canPublish && canPublishCurrent && (
            <Button
              variant="contained"
              color="primary"
              onClick={() => setConfirmAction("publish")}
            >
              {t("recruitment.vacancies.publish")}
            </Button>
          )}
          {canClose && canCloseCurrent && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => setConfirmAction("close")}
            >
              {t("recruitment.vacancies.close")}
            </Button>
          )}
          {canDelete && canDeleteCurrent && (
            <Button
              variant="outlined"
              color="error"
              onClick={() => setConfirmAction("delete")}
            >
              {t("recruitment.vacancies.delete")}
            </Button>
          )}
        </Box>
      </Box>

      <SectionCard sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            gap: 2,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <RecruitmentStatusBadge kind="vacancy" value={vacancy.status} />
          <RecruitmentStatusBadge
            kind="employmentType"
            value={vacancy.employmentType}
          />
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("recruitment.vacancies.openings")}: {vacancy.numberOfOpenings}
          </Typography>
          {vacancy.location && (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {vacancy.location}
            </Typography>
          )}
        </Box>
      </SectionCard>

      <SectionCard
        title={t("recruitment.vacancies.sectionDetails")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.vacancies.department")}
              value={vacancy.departmentName ?? "—"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.vacancies.position")}
              value={vacancy.positionName ?? "—"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.vacancies.hiringManager")}
              value={employeeName(vacancy.hiringManagerEmployeeId)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.vacancies.recruiter")}
              value={employeeName(vacancy.recruiterEmployeeId)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.vacancies.salaryRange")}
              value={
                vacancy.minSalary == null && vacancy.maxSalary == null
                  ? "—"
                  : `${vacancy.minSalary != null ? formatRecruitmentCurrency(vacancy.minSalary, language) : "—"} – ${vacancy.maxSalary != null ? formatRecruitmentCurrency(vacancy.maxSalary, language) : "—"}`
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.vacancies.expiresOn")}
              value={
                vacancy.expiresOn
                  ? formatRecruitmentDate(vacancy.expiresOn, language)
                  : "—"
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.vacancies.publishedOn")}
              value={
                vacancy.publishedOn
                  ? formatRecruitmentDate(vacancy.publishedOn, language)
                  : "—"
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.vacancies.closedOn")}
              value={
                vacancy.closedOn
                  ? formatRecruitmentDate(vacancy.closedOn, language)
                  : "—"
              }
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard
        title={t("recruitment.vacancies.sectionDescriptions")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.vacancies.descriptionEn")}
              value={
                <Typography variant="body2">
                  {vacancy.descriptionEn || "—"}
                </Typography>
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.vacancies.descriptionAr")}
              value={
                <Typography variant="body2">
                  {vacancy.descriptionAr || "—"}
                </Typography>
              }
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <DetailRow
              label={t("recruitment.vacancies.requirements")}
              value={
                <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                  {vacancy.requirements || "—"}
                </Typography>
              }
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <DetailRow
              label={t("recruitment.vacancies.notes")}
              value={
                <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                  {vacancy.notes || "—"}
                </Typography>
              }
            />
          </Grid>
        </Grid>
      </SectionCard>

      <ConfirmDialog
        open={confirmAction === "delete"}
        title={t("recruitment.common.deleteTitle")}
        message={t("recruitment.vacancies.deleteConfirm")}
        itemName={`${vacancy.code} — ${title}`}
        confirmLabel={t("recruitment.vacancies.delete")}
        confirmColor="error"
        loading={deleteVacancy.isPending}
        onConfirm={runAction}
        onCancel={() => setConfirmAction(null)}
      />
      <ConfirmDialog
        open={confirmAction === "publish"}
        title={t("recruitment.vacancies.publishTitle")}
        message={t("recruitment.vacancies.publishConfirm")}
        itemName={`${vacancy.code} — ${title}`}
        confirmLabel={t("recruitment.vacancies.publish")}
        confirmColor="primary"
        loading={publishVacancy.isPending}
        onConfirm={runAction}
        onCancel={() => setConfirmAction(null)}
      />
      <ConfirmDialog
        open={confirmAction === "close"}
        title={t("recruitment.vacancies.closeTitle")}
        message={t("recruitment.vacancies.closeConfirm")}
        itemName={`${vacancy.code} — ${title}`}
        confirmLabel={t("recruitment.vacancies.close")}
        confirmColor="warning"
        loading={closeVacancy.isPending}
        onConfirm={runAction}
        onCancel={() => setConfirmAction(null)}
      />
    </Box>
  );
}
