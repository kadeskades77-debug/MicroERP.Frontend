import { Box, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { PageHeader } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { RecruitmentAccessDenied, VacancyForm } from "../components";

export function CreateVacancyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobVacancy.create,
  );

  const breadcrumbs = [
    { label: t("common.home"), to: "/dashboard" },
    { label: t("recruitment.vacancies.title"), to: "/recruitment/vacancies" },
    { label: t("recruitment.vacancies.newTitle") },
  ];

  if (!canCreate) {
    return (
      <RecruitmentAccessDenied
        title={t("recruitment.vacancies.newTitle")}
        breadcrumbs={breadcrumbs}
      />
    );
  }

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <PageHeader
        title={t("recruitment.vacancies.newTitle")}
        subtitle={t("recruitment.vacancies.newSubtitle")}
        breadcrumbs={breadcrumbs}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/recruitment/vacancies")}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />
      <VacancyForm />
    </Box>
  );
}
