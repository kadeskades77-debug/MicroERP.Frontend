import { Box, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { PageHeader } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { CandidateForm, RecruitmentAccessDenied } from "../components";

export function CreateCandidatePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.candidate.create,
  );

  const breadcrumbs = [
    { label: t("common.home"), to: "/dashboard" },
    { label: t("recruitment.candidates.title"), to: "/recruitment/candidates" },
    { label: t("recruitment.candidates.newTitle") },
  ];

  if (!canCreate) {
    return (
      <RecruitmentAccessDenied
        title={t("recruitment.candidates.newTitle")}
        breadcrumbs={breadcrumbs}
      />
    );
  }

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <PageHeader
        title={t("recruitment.candidates.newTitle")}
        subtitle={t("recruitment.candidates.newSubtitle")}
        breadcrumbs={breadcrumbs}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/recruitment/candidates")}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />
      <CandidateForm />
    </Box>
  );
}
