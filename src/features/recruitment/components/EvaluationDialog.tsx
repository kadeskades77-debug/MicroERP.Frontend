import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { RECOMMENDATION_OPTIONS } from "../constants/recruitmentConstants";
import { useCreateEvaluation, useUpdateEvaluation } from "../hooks/useEvaluations";
import {
  createEvaluationSchema,
  evaluationFormToCreatePayload,
  evaluationFormToUpdatePayload,
  type EvaluationFormData,
} from "../schemas/evaluationSchemas";
import type { InterviewEvaluationDto } from "../types/interview.types";

interface EvaluationDialogProps {
  open: boolean;
  interviewId: number;
  /** When set, the dialog edits this existing evaluation. */
  editingEvaluation?: InterviewEvaluationDto | null;
  onClose: () => void;
  onSaved?: () => void;
}

const RATING_OPTIONS = [1, 2, 3, 4, 5];

export function EvaluationDialog({
  open,
  interviewId,
  editingEvaluation,
  onClose,
  onSaved,
}: EvaluationDialogProps) {
  const { t } = useTranslation();
  const { showSuccess, showError } = useSnackbar();
  const createEvaluation = useCreateEvaluation();
  const updateEvaluation = useUpdateEvaluation();
  const [serverError, setServerError] = useState("");
  const isEdit = editingEvaluation != null;

  const schema = useMemo(() => createEvaluationSchema(t), [t]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EvaluationFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      overallRating: editingEvaluation?.overallRating ?? 0,
      recommendation: editingEvaluation?.recommendation ?? 0,
      technicalSkillsRating: editingEvaluation?.technicalSkillsRating ?? null,
      communicationRating: editingEvaluation?.communicationRating ?? null,
      cultureFitRating: editingEvaluation?.cultureFitRating ?? null,
      strengths: editingEvaluation?.strengths ?? "",
      weaknesses: editingEvaluation?.weaknesses ?? "",
      comments: editingEvaluation?.comments ?? "",
    },
  });

  const watchedOverallRating = useWatch({ control, name: "overallRating" });
  const watchedRecommendation = useWatch({ control, name: "recommendation" });
  const watchedTechnicalSkillsRating = useWatch({
    control,
    name: "technicalSkillsRating",
  });
  const watchedCommunicationRating = useWatch({
    control,
    name: "communicationRating",
  });
  const watchedCultureFitRating = useWatch({
    control,
    name: "cultureFitRating",
  });
  const watchedOptionalRatings = {
    technicalSkillsRating: watchedTechnicalSkillsRating,
    communicationRating: watchedCommunicationRating,
    cultureFitRating: watchedCultureFitRating,
  } as const;

  function handleClose() {
    reset();
    setServerError("");
    onClose();
  }

  function onSubmit(data: EvaluationFormData) {
    setServerError("");

    if (isEdit && editingEvaluation) {
      updateEvaluation.mutate(
        { id: editingEvaluation.id, dto: evaluationFormToUpdatePayload(data) },
        {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(t("recruitment.common.saveSuccess"));
              onSaved?.();
              handleClose();
            } else {
              setServerError(result.message || t("recruitment.common.saveError"));
            }
          },
          onError: () => showError(t("recruitment.common.saveError")),
        },
      );
      return;
    }

    createEvaluation.mutate(
      evaluationFormToCreatePayload(data, interviewId),
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("recruitment.evaluations.createSuccess"));
            onSaved?.();
            handleClose();
          } else {
            setServerError(result.message || t("recruitment.common.saveError"));
          }
        },
        onError: () => showError(t("recruitment.common.saveError")),
      },
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 600, fontSize: "1.125rem" }}>
        {isEdit
          ? t("recruitment.evaluations.editTitle")
          : t("recruitment.evaluations.createTitle")}
      </DialogTitle>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent>
          {serverError && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
              {serverError}
            </Alert>
          )}
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth error={!!errors.overallRating}>
                <InputLabel>
                  {t("recruitment.evaluations.overallRating")}
                </InputLabel>
                <Select
                  label={t("recruitment.evaluations.overallRating")}
                  value={watchedOverallRating || 0}
                  onChange={(event) =>
                    setValue("overallRating", Number(event.target.value), {
                      shouldValidate: true,
                    })
                  }
                  disabled={isSubmitting}
                >
                  <MenuItem value={0} disabled>
                    {t("recruitment.evaluations.selectRating")}
                  </MenuItem>
                  {RATING_OPTIONS.map((rating) => (
                    <MenuItem key={rating} value={rating}>
                      {rating}
                    </MenuItem>
                  ))}
                </Select>
                {errors.overallRating && (
                  <FormHelperText>
                    {errors.overallRating.message}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth error={!!errors.recommendation}>
                <InputLabel>
                  {t("recruitment.evaluations.recommendation")}
                </InputLabel>
                <Select
                  label={t("recruitment.evaluations.recommendation")}
                  value={watchedRecommendation || 0}
                  onChange={(event) =>
                    setValue("recommendation", Number(event.target.value), {
                      shouldValidate: true,
                    })
                  }
                  disabled={isSubmitting}
                >
                  <MenuItem value={0} disabled>
                    {t("recruitment.evaluations.selectRecommendation")}
                  </MenuItem>
                  {RECOMMENDATION_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {t(option.labelKey)}
                    </MenuItem>
                  ))}
                </Select>
                {errors.recommendation && (
                  <FormHelperText>
                    {errors.recommendation.message}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>
            {(
              [
                ["technicalSkillsRating", "technicalSkills"],
                ["communicationRating", "communication"],
                ["cultureFitRating", "cultureFit"],
              ] as const
            ).map(([field, labelKey]) => (
              <Grid key={field} size={{ xs: 12, sm: 4 }}>
                <FormControl fullWidth error={!!errors[field]}>
                  <InputLabel>
                    {t(`recruitment.evaluations.${labelKey}`)}
                  </InputLabel>
                  <Select
                    label={t(`recruitment.evaluations.${labelKey}`)}
                    value={watchedOptionalRatings[field] ?? 0}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      setValue(field, value === 0 ? null : value, {
                        shouldValidate: true,
                      });
                    }}
                    disabled={isSubmitting}
                  >
                    <MenuItem value={0}>
                      {t("recruitment.evaluations.notRated")}
                    </MenuItem>
                    {RATING_OPTIONS.map((rating) => (
                      <MenuItem key={rating} value={rating}>
                        {rating}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors[field] && (
                    <FormHelperText>{errors[field]?.message}</FormHelperText>
                  )}
                </FormControl>
              </Grid>
            ))}
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("recruitment.evaluations.strengths")}
                fullWidth
                multiline
                minRows={2}
                disabled={isSubmitting}
                error={!!errors.strengths}
                helperText={errors.strengths?.message}
                {...register("strengths")}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("recruitment.evaluations.weaknesses")}
                fullWidth
                multiline
                minRows={2}
                disabled={isSubmitting}
                error={!!errors.weaknesses}
                helperText={errors.weaknesses?.message}
                {...register("weaknesses")}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("recruitment.evaluations.comments")}
                fullWidth
                multiline
                minRows={2}
                disabled={isSubmitting}
                error={!!errors.comments}
                helperText={errors.comments?.message}
                {...register("comments")}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={handleClose}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
            sx={{ minWidth: 120 }}
          >
            {isSubmitting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("common.save")
            )}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
