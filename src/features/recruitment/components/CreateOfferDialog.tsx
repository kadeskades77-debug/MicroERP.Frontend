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
  Grid,
  TextField,
} from "@mui/material";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useCreateJobOffer, useUpdateJobOffer } from "../hooks/useOffers";
import {
  createOfferSchema,
  offerFormToCreatePayload,
  offerFormToUpdatePayload,
  type OfferFormData,
} from "../schemas/offerSchemas";
import type { JobOfferDto } from "../types/offer.types";
import { toDateInputValue, todayInputValue } from "../utils/date";

interface CreateOfferDialogProps {
  open: boolean;
  jobApplicationId: number;
  /** When set, the dialog edits this Draft offer instead of creating. */
  editingOffer?: JobOfferDto | null;
  onClose: () => void;
  onSaved?: () => void;
}

export function CreateOfferDialog({
  open,
  jobApplicationId,
  editingOffer,
  onClose,
  onSaved,
}: CreateOfferDialogProps) {
  const { t } = useTranslation();
  const { showSuccess, showError } = useSnackbar();
  const createOffer = useCreateJobOffer();
  const updateOffer = useUpdateJobOffer();
  const [serverError, setServerError] = useState("");
  const isEdit = editingOffer != null;

  const schema = useMemo(() => createOfferSchema(t), [t]);
  const minDate = todayInputValue();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OfferFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      salary: editingOffer?.salary ?? 0,
      startDate: toDateInputValue(editingOffer?.startDate) || minDate,
      expiryDate: toDateInputValue(editingOffer?.expiryDate) || "",
      benefits: editingOffer?.benefits ?? "",
      termsNotes: editingOffer?.termsNotes ?? "",
    },
  });

  function handleClose() {
    reset();
    setServerError("");
    onClose();
  }

  function onSubmit(data: OfferFormData) {
    setServerError("");

    if (isEdit && editingOffer) {
      updateOffer.mutate(
        { id: editingOffer.id, dto: offerFormToUpdatePayload(data) },
        {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(
                result.message || t("recruitment.common.saveSuccess"),
              );
              onSaved?.();
              handleClose();
            } else {
              setServerError(
                result.message || t("recruitment.common.saveError"),
              );
            }
          },
          onError: () => showError(t("recruitment.common.saveError")),
        },
      );
      return;
    }

    createOffer.mutate(
      offerFormToCreatePayload(data, jobApplicationId),
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(
              result.message || t("recruitment.offers.createSuccess"),
            );
            reset();
            onSaved?.();
            handleClose();
          } else {
            setServerError(
              result.message || t("recruitment.common.saveError"),
            );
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
          ? t("recruitment.offers.editTitle")
          : t("recruitment.offers.createTitle")}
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
              <TextField
                label={t("recruitment.offers.salary")}
                type="number"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.salary}
                helperText={errors.salary?.message}
                slotProps={{
                  htmlInput: { min: 0, step: "0.01" },
                  inputLabel: { shrink: true },
                }}
                {...register("salary", {
                  setValueAs: (value) =>
                    value === "" ? NaN : Number(value),
                })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("recruitment.offers.startDate")}
                type="date"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.startDate}
                helperText={errors.startDate?.message}
                slotProps={{
                  inputLabel: { shrink: true },
                  htmlInput: { min: minDate },
                }}
                {...register("startDate")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("recruitment.offers.expiryDate")}
                type="date"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.expiryDate}
                helperText={errors.expiryDate?.message}
                slotProps={{
                  inputLabel: { shrink: true },
                  htmlInput: { min: minDate },
                }}
                {...register("expiryDate")}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("recruitment.offers.benefits")}
                fullWidth
                multiline
                minRows={2}
                disabled={isSubmitting}
                error={!!errors.benefits}
                helperText={errors.benefits?.message}
                {...register("benefits")}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("recruitment.offers.terms")}
                fullWidth
                multiline
                minRows={2}
                disabled={isSubmitting}
                error={!!errors.termsNotes}
                helperText={errors.termsNotes?.message}
                {...register("termsNotes")}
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
