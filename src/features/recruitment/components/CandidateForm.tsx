import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { SectionCard } from "../../../components";
import { CANDIDATE_SOURCE_OPTIONS } from "../constants/recruitmentConstants";
import {
  useCreateCandidate,
  useUpdateCandidate,
} from "../hooks/useCandidates";
import {
  candidateFormToCreatePayload,
  candidateFormToUpdatePayload,
  createCandidateSchema,
  type CreateCandidateFormData,
} from "../schemas/candidateSchemas";
import type { CandidateDto } from "../types/candidate.types";
import { CandidateSource } from "../types/recruitment.enums";
import { focusFirstFormError } from "../utils/form";

interface CandidateFormProps {
  candidate?: CandidateDto | null;
}

export function CandidateForm({ candidate }: CandidateFormProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showSuccess } = useSnackbar();
  const createCandidate = useCreateCandidate();
  const updateCandidate = useUpdateCandidate();
  const [serverError, setServerError] = useState("");

  const isEdit = candidate != null;
  const schema = useMemo(() => createCandidateSchema(t), [t]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateCandidateFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: candidate?.fullName ?? "",
      email: candidate?.email ?? "",
      phone: candidate?.phone ?? "",
      source: candidate?.source ?? CandidateSource.Direct,
      currentTitle: candidate?.currentTitle ?? "",
      yearsOfExperience: candidate?.yearsOfExperience ?? 0,
      expectedSalary: candidate?.expectedSalary ?? null,
      linkedinUrl: candidate?.linkedinUrl ?? "",
      portfolioUrl: candidate?.portfolioUrl ?? "",
      notes: candidate?.notes ?? "",
    },
  });

  const watchedSource = useWatch({ control, name: "source" });

  function onSubmit(data: CreateCandidateFormData) {
    setServerError("");

    if (isEdit && candidate) {
      updateCandidate.mutate(
        { id: candidate.id, dto: candidateFormToUpdatePayload(data) },
        {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(t("recruitment.common.saveSuccess"));
              navigate(`/recruitment/candidates/${candidate.id}`);
            } else {
              setServerError(result.message || t("recruitment.common.saveError"));
            }
          },
          onError: () => setServerError(t("recruitment.common.saveError")),
        },
      );
      return;
    }

    createCandidate.mutate(candidateFormToCreatePayload(data), {
      onSuccess: (result) => {
        if (result.success && result.data) {
          showSuccess(t("recruitment.common.saveSuccess"));
          navigate(`/recruitment/candidates/${result.data.id}`);
        } else {
          setServerError(result.message || t("recruitment.common.saveError"));
        }
      },
      onError: () => setServerError(t("recruitment.common.saveError")),
    });
  }

  return (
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
        title={t("recruitment.candidates.sectionProfile")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.candidates.fullName")}
              fullWidth
              disabled={isSubmitting}
              error={!!errors.fullName}
              helperText={errors.fullName?.message}
              {...register("fullName")}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl
              fullWidth
              error={!!errors.source}
              disabled={isSubmitting}
            >
              <InputLabel>{t("recruitment.candidates.source")}</InputLabel>
              <Select
                label={t("recruitment.candidates.source")}
                value={watchedSource}
                onChange={(event) =>
                  setValue("source", Number(event.target.value), {
                    shouldValidate: true,
                  })
                }
              >
                {CANDIDATE_SOURCE_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {t(option.labelKey)}
                  </MenuItem>
                ))}
              </Select>
              {errors.source && (
                <FormHelperText>{errors.source.message}</FormHelperText>
              )}
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.candidates.email")}
              type="email"
              fullWidth
              disabled={isSubmitting}
              error={!!errors.email}
              helperText={
                errors.email?.message ??
                t("recruitment.candidates.emailOrPhoneHint")
              }
              {...register("email")}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.candidates.phone")}
              fullWidth
              disabled={isSubmitting}
              error={!!errors.phone}
              helperText={errors.phone?.message}
              {...register("phone")}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.candidates.currentTitle")}
              fullWidth
              disabled={isSubmitting}
              error={!!errors.currentTitle}
              helperText={errors.currentTitle?.message}
              {...register("currentTitle")}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.candidates.yearsExperience")}
              type="number"
              fullWidth
              disabled={isSubmitting}
              error={!!errors.yearsOfExperience}
              helperText={errors.yearsOfExperience?.message}
              slotProps={{ htmlInput: { min: 0, max: 100 } }}
              {...register("yearsOfExperience", {
                setValueAs: (value) =>
                  value === "" ? NaN : Number(value),
              })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.candidates.expectedSalary")}
              type="number"
              fullWidth
              disabled={isSubmitting}
              error={!!errors.expectedSalary}
              helperText={errors.expectedSalary?.message}
              slotProps={{
                htmlInput: { min: 0, step: "0.01" },
                inputLabel: { shrink: true },
              }}
              {...register("expectedSalary", {
                setValueAs: (value) =>
                  value === "" || value === null
                    ? null
                    : Number(value),
              })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label={t("recruitment.candidates.notes")}
              fullWidth
              multiline
              minRows={2}
              disabled={isSubmitting}
              error={!!errors.notes}
              helperText={errors.notes?.message}
              {...register("notes")}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard
        title={t("recruitment.candidates.sectionLinks")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.candidates.linkedinUrl")}
              fullWidth
              disabled={isSubmitting}
              error={!!errors.linkedinUrl}
              helperText={errors.linkedinUrl?.message}
              placeholder="https://"
              {...register("linkedinUrl")}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.candidates.portfolioUrl")}
              fullWidth
              disabled={isSubmitting}
              error={!!errors.portfolioUrl}
              helperText={errors.portfolioUrl?.message}
              placeholder="https://"
              {...register("portfolioUrl")}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 1.5,
          mt: 3,
        }}
      >
        <Button
          variant="outlined"
          onClick={() => navigate("/recruitment/candidates")}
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
            t("common.save")
          )}
        </Button>
      </Box>
    </Box>
  );
}
