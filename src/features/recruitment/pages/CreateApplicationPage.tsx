import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import { useCallback, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { PageHeader, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { getCandidates } from "../api/candidateApi";
import { getJobVacancies } from "../api/jobVacancyApi";
import {
  RecruitmentAccessDenied,
  ServerSearchAutocomplete,
  type RecServerOption,
} from "../components";
import { useCreateJobApplication } from "../hooks/useApplications";
import { useCandidate } from "../hooks/useCandidates";
import { useJobVacancy } from "../hooks/useVacancies";
import {
  applicationFormToPayload,
  createApplicationSchema,
  type CreateApplicationFormData,
} from "../schemas/applicationSchemas";
import { focusFirstFormError } from "../utils/form";

export function CreateApplicationPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { showSuccess } = useSnackbar();
  const createApplication = useCreateJobApplication();
  const [serverError, setServerError] = useState("");
  const [searchParams] = useSearchParams();

  const prefillVacancyId = Number(searchParams.get("vacancyId")) || null;
  const prefillCandidateId = Number(searchParams.get("candidateId")) || null;

  const { data: prefillVacancy } = useJobVacancy(prefillVacancyId ?? 0);
  const { data: prefillCandidate } = useCandidate(prefillCandidateId ?? 0);

  const canApply = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobApplication.apply,
  );

  const schema = useMemo(() => createApplicationSchema(t), [t]);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CreateApplicationFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      jobVacancyId: prefillVacancyId ?? 0,
      candidateId: prefillCandidateId ?? 0,
      coverLetter: "",
    },
  });

  const watchedJobVacancyId = useWatch({ control, name: "jobVacancyId" });
  const watchedCandidateId = useWatch({ control, name: "candidateId" });

  const fetchVacancyOptions = useCallback(
    async (search: string): Promise<RecServerOption[]> => {
      const result = await getJobVacancies({
        search: search || undefined,
        pageNumber: 1,
        pageSize: 10,
      });
      return (result.data?.items ?? []).map((vacancy) => ({
        id: vacancy.id,
        label:
          language === "ar"
            ? vacancy.titleAr || vacancy.titleEn
            : vacancy.titleEn || vacancy.titleAr,
      }));
    },
    [language],
  );

  const fetchCandidateOptions = useCallback(
    async (search: string): Promise<RecServerOption[]> => {
      const result = await getCandidates({
        search: search || undefined,
        pageNumber: 1,
        pageSize: 10,
      });
      return (result.data?.items ?? []).map((candidate) => ({
        id: candidate.id,
        label: candidate.fullName,
      }));
    },
    [],
  );

  const vacancyValueLabel = prefillVacancy?.data
    ? language === "ar"
      ? prefillVacancy.data.titleAr || prefillVacancy.data.titleEn
      : prefillVacancy.data.titleEn || prefillVacancy.data.titleAr
    : null;

  const breadcrumbs = [
    { label: t("common.home"), to: "/dashboard" },
    {
      label: t("recruitment.applications.title"),
      to: "/recruitment/applications",
    },
    { label: t("recruitment.common.new") },
  ];

  if (!canApply) {
    return (
      <RecruitmentAccessDenied
        title={t("recruitment.applications.newTitle")}
        breadcrumbs={breadcrumbs}
      />
    );
  }

  function onSubmit(data: CreateApplicationFormData) {
    setServerError("");

    createApplication.mutate(applicationFormToPayload(data), {
      onSuccess: (result) => {
        if (result.success && result.data) {
          showSuccess(
            result.message || t("recruitment.applications.createSuccess"),
          );
          navigate(`/recruitment/applications/${result.data.id}`);
        } else {
          setServerError(
            result.message || t("recruitment.applications.createError"),
          );
        }
      },
      onError: () => setServerError(t("recruitment.applications.createError")),
    });
  }

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <PageHeader
        title={t("recruitment.applications.newTitle")}
        subtitle={t("recruitment.applications.newSubtitle")}
        breadcrumbs={breadcrumbs}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/recruitment/applications")}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />

      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit, focusFirstFormError)}
        noValidate
      >
        {serverError && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {serverError}
          </Alert>
        )}

        <SectionCard
          title={t("recruitment.applications.sectionApplication")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <ServerSearchAutocomplete
                label={t("recruitment.applications.vacancy")}
                value={watchedJobVacancyId || null}
                valueLabel={vacancyValueLabel}
                onChange={(id) =>
                  setValue("jobVacancyId", id ?? 0, {
                    shouldValidate: true,
                  })
                }
                fetchOptions={fetchVacancyOptions}
                error={!!errors.jobVacancyId}
                helperText={errors.jobVacancyId?.message}
                disabled={isSubmitting}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <ServerSearchAutocomplete
                label={t("recruitment.applications.candidate")}
                value={watchedCandidateId || null}
                valueLabel={prefillCandidate?.data?.fullName ?? null}
                onChange={(id) =>
                  setValue("candidateId", id ?? 0, {
                    shouldValidate: true,
                  })
                }
                fetchOptions={fetchCandidateOptions}
                error={!!errors.candidateId}
                helperText={errors.candidateId?.message}
                disabled={isSubmitting}
                required
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("recruitment.applications.coverLetter")}
                fullWidth
                multiline
                minRows={4}
                disabled={isSubmitting}
                error={!!errors.coverLetter}
                helperText={errors.coverLetter?.message}
                {...register("coverLetter")}
              />
              <Typography
                variant="caption"
                sx={{ color: "text.secondary", mt: 0.5, display: "block" }}
              >
                {t("recruitment.applications.coverLetterHint")}
              </Typography>
            </Grid>
          </Grid>
        </SectionCard>

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 1.5,
          }}
        >
          <Button
            variant="outlined"
            onClick={() => navigate("/recruitment/applications")}
            disabled={isSubmitting}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
            sx={{ minWidth: 140 }}
          >
            {isSubmitting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("recruitment.applications.create")
            )}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
