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
  TextField,
} from "@mui/material";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useRejectJobApplication } from "../hooks/useApplications";
import {
  rejectApplicationSchema,
  type RejectApplicationFormData,
} from "../schemas/dialogSchemas";

interface RejectApplicationDialogProps {
  open: boolean;
  applicationId: number;
  /** Only collected when the application is currently in Screening. */
  fromScreening: boolean;
  onClose: () => void;
}

export function RejectApplicationDialog({
  open,
  applicationId,
  fromScreening,
  onClose,
}: RejectApplicationDialogProps) {
  const { t } = useTranslation();
  const { showSuccess, showError } = useSnackbar();
  const rejectApplication = useRejectJobApplication();
  const [serverError, setServerError] = useState("");

  const schema = useMemo(() => rejectApplicationSchema(t), [t]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RejectApplicationFormData>({
    resolver: zodResolver(schema),
    defaultValues: { reason: "", screeningNotes: "" },
  });

  function handleClose() {
    reset({ reason: "", screeningNotes: "" });
    setServerError("");
    onClose();
  }

  function onSubmit(data: RejectApplicationFormData) {
    setServerError("");

    rejectApplication.mutate(
      {
        id: applicationId,
        dto: {
          reason: data.reason,
          screeningNotes: fromScreening
            ? data.screeningNotes?.trim() || null
            : null,
        },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(
              result.message || t("recruitment.applications.rejectSuccess"),
            );
            handleClose();
          } else {
            setServerError(
              result.message || t("recruitment.common.saveError"),
            );
          }
        },
        onError: () => {
          showError(t("recruitment.common.saveError"));
        },
      },
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 600, fontSize: "1.125rem" }}>
        {t("recruitment.applications.rejectTitle")}
      </DialogTitle>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent>
          {serverError && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
              {serverError}
            </Alert>
          )}
          <TextField
            label={t("recruitment.applications.rejectionReason")}
            fullWidth
            multiline
            minRows={3}
            required
            disabled={isSubmitting}
            error={!!errors.reason}
            helperText={errors.reason?.message}
            slotProps={{ htmlInput: { maxLength: 2000 } }}
            {...register("reason")}
          />
          {fromScreening && (
            <TextField
              label={t("recruitment.applications.screeningNotes")}
              fullWidth
              multiline
              minRows={2}
              disabled={isSubmitting}
              error={!!errors.screeningNotes}
              helperText={errors.screeningNotes?.message}
              sx={{ mt: 2 }}
              {...register("screeningNotes")}
            />
          )}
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
            color="error"
            disabled={isSubmitting}
            sx={{ minWidth: 110 }}
          >
            {isSubmitting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("recruitment.applications.rejectConfirm")
            )}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
