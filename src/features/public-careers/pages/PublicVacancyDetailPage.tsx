import { Box, Button, Grid, Typography } from "@mui/material";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";

import { useTranslation } from "../../../app/i18n";
import {
  DetailRow,
  EmptyState,
  PageError,
  PageHeader,
  PageShell,
  SectionCard,
  StatusBadge,
} from "../../../components";
import { typeScale } from "../../../app/theme/tokens";
import { formatRecruitmentDate } from "../../recruitment/utils/format";
import { getEmploymentTypeKey } from "../../recruitment/utils/statusMaps";
import { usePublicJobVacancy } from "../hooks/usePublicJobPortal";
import { isPublicVacancyNotFound } from "../utils/publicVacancyNotFound";

export function PublicVacancyDetailPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const vacancyId = Number(id);

  const { data, isLoading, isError, error, refetch, isRefetching } =
    usePublicJobVacancy(vacancyId);

  const vacancy = data?.success ? data.data : null;
  const notFound = !isLoading && !isError && !vacancy;
  const notFoundError = isError && isPublicVacancyNotFound(error);

  const breadcrumbs = [
    { label: t("publicCareers.list.title"), to: "/careers" },
    { label: t("publicCareers.detail.backToList") },
  ];

  if (isLoading) {
    return (
      <PageShell width="detail" padding="page">
        <PageHeader title={t("publicCareers.list.title")} breadcrumbs={breadcrumbs} />
        <Box sx={{ py: 4 }} role="status" aria-live="polite">
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("common.loading")}
          </Typography>
        </Box>
      </PageShell>
    );
  }

  if (notFoundError) {
    return (
      <PageShell width="detail" padding="page">
        <PageHeader title={t("publicCareers.list.title")} breadcrumbs={breadcrumbs} />
        <EmptyState
          title={t("publicCareers.detail.notFoundTitle")}
          description={t("publicCareers.detail.notFoundDescription")}
          action={
            <Button
              component={RouterLink}
              to="/careers"
              variant="outlined"
              sx={{ color: "text.secondary" }}
            >
              {t("publicCareers.detail.backToList")}
            </Button>
          }
        />
      </PageShell>
    );
  }

  if (isError) {
    return (
      <PageShell width="detail" padding="page">
        <PageHeader title={t("publicCareers.list.title")} breadcrumbs={breadcrumbs} />
        <PageError
          message={t("publicCareers.detail.loadError")}
          action={
            <Button
              variant="outlined"
              size="small"
              onClick={() => void refetch()}
              disabled={isRefetching}
              sx={{ mt: 1, color: "text.secondary" }}
            >
              {t("common.retry")}
            </Button>
          }
        />
      </PageShell>
    );
  }

  if (notFound || !vacancy) {
    return (
      <PageShell width="detail" padding="page">
        <PageHeader title={t("publicCareers.list.title")} breadcrumbs={breadcrumbs} />
        <EmptyState
          title={t("publicCareers.detail.notFoundTitle")}
          description={t("publicCareers.detail.notFoundDescription")}
          action={
            <Button
              component={RouterLink}
              to="/careers"
              variant="outlined"
              sx={{ color: "text.secondary" }}
            >
              {t("publicCareers.detail.backToList")}
            </Button>
          }
        />
      </PageShell>
    );
  }

  const title =
    language === "ar"
      ? vacancy.titleAr || vacancy.titleEn
      : vacancy.titleEn || vacancy.titleAr;

  const description =
    language === "ar"
      ? vacancy.descriptionAr || vacancy.descriptionEn
      : vacancy.descriptionEn || vacancy.descriptionAr;

  const employmentTypeKey = getEmploymentTypeKey(vacancy.employmentType);

  return (
    <PageShell width="detail" padding="page">
      <PageHeader
        title={title}
        subtitle={vacancy.code}
        breadcrumbs={[
          { label: t("publicCareers.list.title"), to: "/careers" },
          { label: title },
        ]}
        actions={
          <Button
            component={RouterLink}
            to={`/careers/vacancies/${vacancy.id}/apply`}
            variant="contained"
          >
            {t("publicCareers.detail.applyNow")}
          </Button>
        }
      />

      <SectionCard title={t("publicCareers.detail.code")} sx={{ mb: 3 }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("publicCareers.detail.code")}
              value={vacancy.code}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("publicCareers.detail.employmentType")}
              value={
                employmentTypeKey ? (
                  <StatusBadge label={t(employmentTypeKey)} variant="info" />
                ) : (
                  "—"
                )
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("publicCareers.detail.department")}
              value={vacancy.departmentName ?? "—"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("publicCareers.detail.position")}
              value={vacancy.positionName ?? "—"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("publicCareers.detail.location")}
              value={vacancy.location ?? "—"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("publicCareers.detail.openings")}
              value={String(vacancy.numberOfOpenings)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("publicCareers.detail.publishedOn")}
              value={
                vacancy.publishedOn
                  ? formatRecruitmentDate(vacancy.publishedOn, language)
                  : "—"
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("publicCareers.detail.expiresOn")}
              value={
                vacancy.expiresOn
                  ? formatRecruitmentDate(vacancy.expiresOn, language)
                  : "—"
              }
            />
          </Grid>
        </Grid>
      </SectionCard>

      {description && (
        <SectionCard title={t("publicCareers.detail.description")} sx={{ mb: 3 }}>
          <Typography
            variant="body2"
            sx={{
              color: "text.primary",
              fontSize: typeScale.bodyLarge.fontSize,
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
            }}
          >
            {description}
          </Typography>
        </SectionCard>
      )}

      {vacancy.requirements && (
        <SectionCard title={t("publicCareers.detail.requirements")} sx={{ mb: 3 }}>
          <Typography
            variant="body2"
            sx={{
              color: "text.primary",
              fontSize: typeScale.bodyLarge.fontSize,
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
            }}
          >
            {vacancy.requirements}
          </Typography>
        </SectionCard>
      )}

      <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
        <Button
          component={RouterLink}
          to="/careers"
          variant="outlined"
          sx={{ color: "text.secondary" }}
        >
          {t("publicCareers.detail.backToList")}
        </Button>
        <Button
          variant="contained"
          onClick={() => navigate(`/careers/vacancies/${vacancy.id}/apply`)}
        >
          {t("publicCareers.detail.applyNow")}
        </Button>
      </Box>
    </PageShell>
  );
}
