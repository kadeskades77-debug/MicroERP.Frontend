import {
  Button,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  ConfirmDialog,
  DetailRow,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageLoading,
  PageShell,
  SectionCard,
  TableRegion,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import {
  RecruitmentAccessDenied,
  RecruitmentStatusBadge,
} from "../components";
import { useJobApplications } from "../hooks/useApplications";
import {
  useCandidate,
  useDeleteCandidate,
} from "../hooks/useCandidates";
import { formatRecruitmentCurrency, formatRecruitmentDate } from "../utils/format";

export function CandidateDetailPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const candidateId = Number(id);
  const { currentUser } = useAuthStore();
  const { showSuccess, showError } = useSnackbar();
  const { data, isLoading, isError, error } = useCandidate(candidateId);
  const deleteCandidate = useDeleteCandidate();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const applicationsQuery = useJobApplications({
    candidateId,
    pageNumber: 1,
    pageSize: 10,
  });
  const applications = applicationsQuery.data?.data?.items ?? [];

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.candidate.view,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.candidate.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.candidate.delete,
  );

  const breadcrumbs = [
    { label: t("common.home"), to: "/dashboard" },
    { label: t("recruitment.candidates.title"), to: "/recruitment/candidates" },
    { label: id ?? t("recruitment.common.details") },
  ];

  if (!canView) {
    return (
      <RecruitmentAccessDenied
        title={t("recruitment.candidates.detailsTitle")}
        breadcrumbs={breadcrumbs}
      />
    );
  }

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !data?.data) {
    return (
      <PageShell width="list">
        <PageError message={error?.message ?? t("recruitment.common.loadError")} />
      </PageShell>
    );
  }

  const candidate = data.data;

  function handleDeleteConfirm() {
    deleteCandidate.mutate(candidateId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("recruitment.common.deleteSuccess"));
          navigate("/recruitment/candidates");
        } else {
          showError(result.message || t("recruitment.common.deleteError"));
        }
        setDeleteOpen(false);
      },
      onError: () => {
        showError(t("recruitment.common.deleteError"));
        setDeleteOpen(false);
      },
    });
  }

  return (
    <PageShell width="list">
      <PageHeader
        title={candidate.fullName}
        subtitle={
          candidate.currentTitle ?? t("recruitment.candidates.detailsSubtitle")
        }
        breadcrumbs={breadcrumbs}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => navigate("/recruitment/candidates")}
              sx={{ color: "text.secondary" }}
            >
              {t("recruitment.common.backToList")}
            </Button>
            {canUpdate && (
              <Button
                variant="outlined"
                onClick={() =>
                  navigate(`/recruitment/candidates/${candidateId}/edit`)
                }
              >
                {t("recruitment.common.edit")}
              </Button>
            )}
            {canDelete && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => setDeleteOpen(true)}
              >
                {t("recruitment.candidates.delete")}
              </Button>
            )}
          </>
        }
      />

      <SectionCard
        title={t("recruitment.candidates.sectionProfile")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.candidates.email")}
              value={candidate.email ?? "—"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.candidates.phone")}
              value={candidate.phone ?? "—"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.candidates.source")}
              value={
                <RecruitmentStatusBadge
                  kind="source"
                  value={candidate.source}
                />
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.candidates.yearsExperience")}
              value={String(candidate.yearsOfExperience)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.candidates.currentTitle")}
              value={candidate.currentTitle ?? "—"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.candidates.expectedSalary")}
              value={
                candidate.expectedSalary != null
                  ? formatRecruitmentCurrency(
                      candidate.expectedSalary,
                      language,
                    )
                  : "—"
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.candidates.linkedinUrl")}
              value={
                candidate.linkedinUrl ? (
                  <Typography
                    variant="body2"
                    component="a"
                    href={candidate.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    sx={{ color: "primary.main" }}
                  >
                    {candidate.linkedinUrl}
                  </Typography>
                ) : (
                  "—"
                )
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.candidates.portfolioUrl")}
              value={
                candidate.portfolioUrl ? (
                  <Typography
                    variant="body2"
                    component="a"
                    href={candidate.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    sx={{ color: "primary.main" }}
                  >
                    {candidate.portfolioUrl}
                  </Typography>
                ) : (
                  "—"
                )
              }
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <DetailRow
              label={t("recruitment.candidates.notes")}
              value={
                <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                  {candidate.notes || "—"}
                </Typography>
              }
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard
        title={t("recruitment.candidates.applicationsSection")}
        sx={{ mb: 3 }}
      >
        {applicationsQuery.isLoading && <LoadingSkeleton rows={3} columns={4} />}

        {applicationsQuery.isError && (
          <PageError
            message={
              applicationsQuery.error?.message ??
              t("recruitment.common.loadError")
            }
          />
        )}

        {!applicationsQuery.isLoading &&
          !applicationsQuery.isError &&
          applications.length === 0 && (
            <EmptyState
              title={t("recruitment.candidates.noApplications")}
              description={t("recruitment.candidates.noApplicationsDescription")}
              action={
                <Button
                  variant="outlined"
                  onClick={() =>
                    navigate(
                      `/recruitment/applications/new?candidateId=${candidateId}`,
                    )
                  }
                >
                  {t("recruitment.applications.create")}
                </Button>
              }
            />
          )}

        {!applicationsQuery.isLoading &&
          !applicationsQuery.isError &&
          applications.length > 0 && (
            <TableRegion label={t("recruitment.applications.title")}>
              <Table sx={{ width: "100%", minWidth: 560 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("recruitment.applications.vacancy")}</TableCell>
                    <TableCell>
                      {t("recruitment.applications.statusColumn")}
                    </TableCell>
                    <TableCell>
                      {t("recruitment.applications.appliedOn")}
                    </TableCell>
                    <TableCell sx={{ textAlign: "end" }}>
                      {t("recruitment.common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {applications.map((application) => (
                    <TableRow key={application.id}>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {application.vacancyTitle ?? "—"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <RecruitmentStatusBadge
                          kind="application"
                          value={application.status}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {formatRecruitmentDate(application.appliedOn, language)}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ textAlign: "end" }}>
                        <Button
                          size="small"
                          onClick={() =>
                            navigate(
                              `/recruitment/applications/${application.id}`,
                            )
                          }
                        >
                          {t("recruitment.common.view")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>
          )}
      </SectionCard>

      <ConfirmDialog
        open={deleteOpen}
        title={t("recruitment.common.deleteTitle")}
        message={t("recruitment.candidates.deleteConfirm")}
        itemName={candidate.fullName}
        confirmLabel={t("recruitment.candidates.delete")}
        confirmColor="error"
        loading={deleteCandidate.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteOpen(false)}
      />
    </PageShell>
  );
}
