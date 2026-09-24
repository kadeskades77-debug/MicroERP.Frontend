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
import { useRescheduleInterview } from "../hooks/useInterviews";
import {
  rescheduleInterviewSchema,
  type RescheduleInterviewFormData,
} from "../schemas/interviewSchemas";
import { toDateTimeInputValue } from "../utils/date";

interface RescheduleInterviewDialogProps {
  open: boolean;
  interviewId: number;
  currentScheduledOn: string;
  onClose: () => void;
}

export function RescheduleInterviewDialog({
  open,
  interviewId,
  currentScheduledOn,
  onClose,
}: RescheduleInterviewDialogProps) {
  const { t } = useTranslation();
  const { showSuccess, showError } = useSnackbar();
  const rescheduleInterview = useRescheduleInterview();
  const [serverError, setServerError] = useState("");

  const schema = useMemo(() => rescheduleInterviewSchema(t), [t]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RescheduleInterviewFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      scheduledOn: toDateTimeInputValue(currentScheduledOn),
    },
  });

  function handleClose() {
    reset({ scheduledOn: toDateTimeInputValue(currentScheduledOn) });
    setServerError("");
    onClose();
  }

  function onSubmit(data: RescheduleInterviewFormData) {
    setServerError("");

    rescheduleInterview.mutate(
      { id: interviewId, dto: { scheduledOn: data.scheduledOn } },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(
              result.message ||
                t("recruitment.interviews.rescheduleSuccess"),
            );
            reset({ scheduledOn: data.scheduledOn });
            onClose();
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
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 600, fontSize: "1.125rem" }}>
        {t("recruitment.interviews.rescheduleTitle")}
      </DialogTitle>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent>
          {serverError && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
              {serverError}
            </Alert>
          )}
          <TextField
            label={t("recruitment.interviews.scheduledOn")}
            type="datetime-local"
            fullWidth
            disabled={isSubmitting}
            error={!!errors.scheduledOn}
            helperText={errors.scheduledOn?.message}
            slotProps={{ inputLabel: { shrink: true } }}
            {...register("scheduledOn")}
          />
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
