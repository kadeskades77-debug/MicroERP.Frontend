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
import { useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Link as RouterLink, useParams } from "react-router-dom";

import { formatDate, useTranslation } from "../../../app/i18n";
import { typeScale } from "../../../app/theme/tokens";
import { getApiErrorMessage } from "../../../services/api/apiError";
import {
  EmptyState,
  FormError,
  PageError,
  PageHeader,
  PageShell,
  SectionCard,
} from "../../../components";
import { focusFirstFormError } from "../../recruitment/utils/form";
import { usePublicJobVacancy, useSubmitPublicJobApplication } from "../hooks/usePublicJobPortal";
import {
  createPublicApplySchema,
  type PublicApplyFormValues,
} from "../schemas/publicApplySchema";
import type { StoredApplyConfirmation } from "../utils/applyConfirmationStorage";
import {
  readApplyConfirmation,
  writeApplyConfirmation,
} from "../utils/applyConfirmationStorage";
import { isPublicVacancyNotFound } from "../utils/publicVacancyNotFound";

export function PublicApplyPage() {
  const { t, language } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const vacancyId = Number(id);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    data: vacancyQuery,
    isLoading: isVacancyLoading,
    isError: isVacancyError,
    error: vacancyError,
  } = usePublicJobVacancy(vacancyId);

  const submitApplication = useSubmitPublicJobApplication();
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState<StoredApplyConfirmation | null>(() =>
    readApplyConfirmation(vacancyId),
  );
  const [selectedFileName, setSelectedFileName] = useState("");

  // When the route vacancyId changes while this component stays mounted,
  // reload only that vacancy's stored confirmation (or none) during
  // render, per React's "adjusting state when props change" pattern.
  const [prevVacancyId, setPrevVacancyId] = useState(vacancyId);
  if (prevVacancyId !== vacancyId) {
    setPrevVacancyId(vacancyId);
    setSuccess(readApplyConfirmation(vacancyId));
  }

  const vacancy = vacancyQuery?.success ? vacancyQuery.data : null;
  const vacancyNotFound =
    isVacancyError && isPublicVacancyNotFound(vacancyError);
  const vacancyUnavailable =
    !isVacancyLoading && !vacancyNotFound && !isVacancyError && !vacancy;

  // A confirmation always belongs to one vacancy: never render a stored
  // or in-memory confirmation on a different vacancy's route.
  const activeSuccess =
    success && success.vacancyId === vacancyId ? success : null;

  const schema = useMemo(() => createPublicApplySchema(t), [t]);

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<PublicApplyFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      yearsOfExperience: null,
      coverLetter: "",
    },
  });

  const pending = submitApplication.isPending || isSubmitting;

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? undefined;
    setValue("cvFile", file as File, { shouldValidate: true });
    setSelectedFileName(file?.name ?? "");
  }

  function handleClearFile() {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setValue("cvFile", undefined as unknown as File, {
      shouldValidate: false,
    });
    clearErrors("cvFile");
    setSelectedFileName("");
  }

  function onSubmit(data: PublicApplyFormValues) {
    setServerError("");

    const phone = data.phone?.trim() ? data.phone.trim() : null;
    const coverLetter = data.coverLetter?.trim()
      ? data.coverLetter.trim()
      : null;

    submitApplication.mutate(
      {
        jobVacancyId: vacancyId,
        fullName: data.fullName.trim(),
        email: data.email.trim(),
        phone,
        yearsOfExperience:
          data.yearsOfExperience === null ||
          data.yearsOfExperience === undefined ||
          Number.isNaN(data.yearsOfExperience)
            ? null
            : data.yearsOfExperience,
        coverLetter,
        cvFile: data.cvFile,
      },
      {
        onSuccess: (result) => {
          if (result.success && result.data) {
            const confirmation: StoredApplyConfirmation = {
              ...result.data,
              vacancyId,
              vacancyTitleAr: vacancy?.titleAr ?? null,
            };
            writeApplyConfirmation(confirmation);
            setSuccess(confirmation);
            return;
          }
          setServerError(
            result.message || t("common.errorFallback"),
          );
        },
        onError: (error) =>
          setServerError(
            getApiErrorMessage(error, t("common.errorFallback")),
          ),
      },
    );
  }

  if (activeSuccess) {
    const confirmationTitle =
      language === "ar"
        ? activeSuccess.vacancyTitleAr || activeSuccess.vacancyTitleEn
        : activeSuccess.vacancyTitleEn || activeSuccess.vacancyTitleAr || "";

    return (
      <PageShell width="detail" padding="page">
        <PageHeader title={t("publicCareers.apply.successTitle")} />
        <SectionCard>
          <Box
            role="status"
            aria-live="polite"
            sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}
          >
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("publicCareers.apply.successDescription")}
            </Typography>

            <Alert severity="success" sx={{ alignItems: "flex-start" }}>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  fontWeight: typeScale.badge.fontWeight,
                  display: "block",
                  mb: 0.5,
                }}
              >
                {t("publicCareers.apply.reference")}
              </Typography>
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: typeScale.cardTitle.fontSize,
                  fontVariantNumeric: "tabular-nums",
                  overflowWrap: "anywhere",
                }}
              >
                {activeSuccess.applicationReference}
              </Typography>
            </Alert>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                  {t("publicCareers.apply.vacancyCode")}
                </Typography>
                <Typography variant="body2">{activeSuccess.vacancyCode}</Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                  {t("publicCareers.apply.vacancyTitle")}
                </Typography>
                <Typography variant="body2">{confirmationTitle}</Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                  {t("publicCareers.apply.appliedOn")}
                </Typography>
                <Typography variant="body2">
                  {formatDate(activeSuccess.appliedOn)}
                </Typography>
              </Grid>
            </Grid>

            <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
              <Button
                component={RouterLink}
                to="/careers"
                variant="contained"
              >
                {t("publicCareers.apply.backToVacancies")}
              </Button>
              <Button
                component={RouterLink}
                to="/careers/track"
                variant="outlined"
                sx={{ color: "text.secondary" }}
              >
                {t("publicCareers.track.navLink")}
              </Button>
            </Box>
          </Box>
        </SectionCard>
      </PageShell>
    );
  }

  if (isVacancyLoading) {
    return (
      <PageShell width="detail" padding="page">
        <PageHeader title={t("publicCareers.apply.title")} />
        <Box sx={{ py: 4 }} role="status" aria-live="polite">
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("common.loading")}
          </Typography>
        </Box>
      </PageShell>
    );
  }

  if (vacancyNotFound) {
    return (
      <PageShell width="detail" padding="page">
        <PageHeader title={t("publicCareers.apply.title")} />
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

  if (isVacancyError) {
    return (
      <PageShell width="detail" padding="page">
        <PageHeader title={t("publicCareers.apply.title")} />
        <PageError message={t("publicCareers.apply.loadVacancyError")} />
      </PageShell>
    );
  }

  if (vacancyUnavailable || !vacancy) {
    return (
      <PageShell width="detail" padding="page">
        <PageHeader title={t("publicCareers.apply.title")} />
        <EmptyState
          title={t("publicCareers.detail.notFoundTitle")}
          description={t("publicCareers.apply.loadVacancyError")}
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

  const vacancyTitle =
    language === "ar"
      ? vacancy.titleAr || vacancy.titleEn
      : vacancy.titleEn || vacancy.titleAr;

  return (
    <PageShell width="detail" padding="page">
      <PageHeader
        title={t("publicCareers.apply.title")}
        subtitle={`${vacancyTitle} — ${vacancy.code}`}
        breadcrumbs={[
          { label: t("publicCareers.list.title"), to: "/careers" },
          {
            label: vacancyTitle,
            to: `/careers/vacancies/${vacancy.id}`,
          },
          { label: t("publicCareers.apply.title") },
        ]}
      />

      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit, focusFirstFormError)}
        noValidate
      >
        {serverError && <FormError message={serverError} />}

        <SectionCard
          title={t("publicCareers.apply.sectionApplication")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("publicCareers.apply.fullName")}
                fullWidth
                required
                disabled={pending}
                autoComplete="name"
                error={!!errors.fullName}
                helperText={errors.fullName?.message}
                {...register("fullName")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("publicCareers.apply.email")}
                type="email"
                fullWidth
                required
                disabled={pending}
                autoComplete="email"
                error={!!errors.email}
                helperText={errors.email?.message}
                {...register("email")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("publicCareers.apply.phone")}
                fullWidth
                disabled={pending}
                autoComplete="tel"
                error={!!errors.phone}
                helperText={
                  errors.phone?.message ??
                  t("publicCareers.apply.phoneHint")
                }
                {...register("phone")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("publicCareers.apply.yearsOfExperience")}
                type="number"
                fullWidth
                disabled={pending}
                slotProps={{ htmlInput: { min: 0, max: 100 } }}
                error={!!errors.yearsOfExperience}
                helperText={
                  errors.yearsOfExperience?.message ??
                  t("publicCareers.apply.yearsOfExperienceHint")
                }
                {...register("yearsOfExperience", {
                  setValueAs: (value) => {
                    if (
                      value === "" ||
                      value === null ||
                      value === undefined ||
                      (typeof value === "number" && Number.isNaN(value))
                    ) {
                      return null;
                    }
                    const parsed =
                      typeof value === "number" ? value : Number(value);
                    return Number.isNaN(parsed) ? null : parsed;
                  },
                })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("publicCareers.apply.coverLetter")}
                fullWidth
                multiline
                minRows={4}
                disabled={pending}
                error={!!errors.coverLetter}
                helperText={errors.coverLetter?.message}
                {...register("coverLetter")}
              />
              <Typography
                variant="caption"
                sx={{ color: "text.secondary", mt: 0.5, display: "block" }}
              >
                {t("publicCareers.apply.coverLetterHint")}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                aria-label={t("publicCareers.apply.cvFile")}
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  flexWrap: "wrap",
                }}
              >
                <Button
                  variant="outlined"
                  disabled={pending}
                  onClick={() => fileInputRef.current?.click()}
                  sx={{ color: "text.secondary" }}
                >
                  {t("publicCareers.apply.cvChoose")}
                </Button>
                <Typography
                  variant="body2"
                  sx={{ color: selectedFileName ? "text.primary" : "text.secondary" }}
                >
                  {selectedFileName}
                </Typography>
                {selectedFileName && (
                  <Button
                    size="small"
                    disabled={pending}
                    onClick={handleClearFile}
                    aria-label={t("common.remove")}
                    sx={{ color: "text.secondary", textTransform: "none" }}
                  >
                    {t("common.remove")}
                  </Button>
                )}
              </Box>
              {errors.cvFile && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ mt: 0.5, display: "block" }}
                >
                  {errors.cvFile.message as string}
                </Typography>
              )}
              <Typography
                variant="caption"
                sx={{ color: "text.secondary", mt: 0.5, display: "block" }}
              >
                {t("publicCareers.apply.cvHint")}
              </Typography>
            </Grid>
          </Grid>
        </SectionCard>

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 1.5,
            flexWrap: "wrap",
          }}
        >
          <Button
            component={RouterLink}
            to={`/careers/vacancies/${vacancy.id}`}
            variant="outlined"
            disabled={pending}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={pending}
            sx={{ minWidth: 160 }}
          >
            {pending ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("publicCareers.apply.submit")
            )}
          </Button>
        </Box>
      </Box>
    </PageShell>
  );
}
