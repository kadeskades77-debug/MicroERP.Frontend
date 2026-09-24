import { Box, Button } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { PageError, PageHeader, PageLoading } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { RecruitmentAccessDenied, VacancyForm } from "../components";
import { useJobVacancy } from "../hooks/useVacancies";
import { VacancyStatus } from "../types/recruitment.enums";

export function UpdateVacancyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const vacancyId = Number(id);
  const { currentUser } = useAuthStore();

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobVacancy.update,
  );

  const { data, isLoading, isError, error } = useJobVacancy(vacancyId);

  const breadcrumbs = [
    { label: t("common.home"), to: "/dashboard" },
    { label: t("recruitment.vacancies.title"), to: "/recruitment/vacancies" },
    { label: t("recruitment.vacancies.editTitle") },
  ];

  if (!canUpdate) {
    return (
      <RecruitmentAccessDenied
        title={t("recruitment.vacancies.editTitle")}
        breadcrumbs={breadcrumbs}
      />
    );
  }

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !data?.data) {
    return (
      <Box sx={{ maxWidth: 1000 }}>
        <PageHeader
          title={t("recruitment.vacancies.editTitle")}
          breadcrumbs={breadcrumbs}
        />
        <PageError message={error?.message ?? t("recruitment.common.loadError")} />
      </Box>
    );
  }

  const vacancy = data.data;

  if (
    vacancy.status === VacancyStatus.Closed ||
    vacancy.status === VacancyStatus.Cancelled
  ) {
    return (
      <Box sx={{ maxWidth: 1000 }}>
        <PageHeader
          title={t("recruitment.vacancies.editTitle")}
          breadcrumbs={breadcrumbs}
          actions={
            <Button
              variant="outlined"
              onClick={() => navigate(`/recruitment/vacancies/${vacancyId}`)}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("recruitment.common.backToList")}
            </Button>
          }
        />
        <PageError message={t("recruitment.vacancies.editNotAllowed")} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <PageHeader
        title={t("recruitment.vacancies.editTitle")}
        subtitle={t("recruitment.vacancies.editSubtitle")}
        breadcrumbs={breadcrumbs}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate(`/recruitment/vacancies/${vacancyId}`)}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />
      <VacancyForm vacancy={vacancy} />
    </Box>
  );
}
