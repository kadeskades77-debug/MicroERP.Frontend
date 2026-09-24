import { Box, Button } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { PageError, PageHeader, PageLoading } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { CandidateForm, RecruitmentAccessDenied } from "../components";
import { useCandidate } from "../hooks/useCandidates";

export function UpdateCandidatePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const candidateId = Number(id);
  const { currentUser } = useAuthStore();

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.candidate.update,
  );

  const { data, isLoading, isError, error } = useCandidate(candidateId);

  const breadcrumbs = [
    { label: t("common.home"), to: "/dashboard" },
    { label: t("recruitment.candidates.title"), to: "/recruitment/candidates" },
    { label: t("recruitment.candidates.editTitle") },
  ];

  if (!canUpdate) {
    return (
      <RecruitmentAccessDenied
        title={t("recruitment.candidates.editTitle")}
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
          title={t("recruitment.candidates.editTitle")}
          breadcrumbs={breadcrumbs}
        />
        <PageError message={error?.message ?? t("recruitment.common.loadError")} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <PageHeader
        title={t("recruitment.candidates.editTitle")}
        subtitle={t("recruitment.candidates.editSubtitle")}
        breadcrumbs={breadcrumbs}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate(`/recruitment/candidates/${candidateId}`)}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />
      <CandidateForm candidate={data.data} />
    </Box>
  );
}
