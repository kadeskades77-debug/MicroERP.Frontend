import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
} from "@mui/material";
import { useId, useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useTranslation } from "../../../app/i18n";

interface RecruitmentReasonDialogProps {
  open: boolean;
  title: string;
  message?: string;
  label: string;
  required: boolean;
  confirmLabel: string;
  confirmColor?: "error" | "warning" | "primary" | "success";
  loading?: boolean;
  serverError?: string;
  onSubmit: (value: string) => void;
  onCancel: () => void;
}

/**
 * Generic dialog for reason/notes collection (reject, cancel, withdraw,
 * screening notes, offer decisions). Validation follows the backend
 * constraint: non-empty when required, max 2000 characters.
 */
export function RecruitmentReasonDialog({
  open,
  title,
  message,
  label,
  required,
  confirmLabel,
  confirmColor = "primary",
  loading = false,
  serverError,
  onSubmit,
  onCancel,
}: RecruitmentReasonDialogProps) {
  const { t } = useTranslation();
  const titleId = useId();
  const descriptionId = useId();

  const schema = useMemo(() => {
    if (required) {
      return z.object({
        value: z
          .string()
          .trim()
          .min(1, t("recruitment.common.reasonRequired"))
          .max(2000, t("common.stringMax", { max: "2000" })),
      });
    }
    return z.object({
      value: z
        .string()
        .max(2000, t("common.stringMax", { max: "2000" }))
        .optional(),
    });
  }, [required, t]);

  type FormData = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { value: "" },
  });

  function handleClose() {
    reset({ value: "" });
    onCancel();
  }

  function handleFormSubmit(data: FormData) {
    onSubmit((data.value ?? "").trim());
    reset({ value: "" });
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={message ? descriptionId : undefined}
    >
      <DialogTitle id={titleId} sx={{ fontWeight: 600, fontSize: "1.125rem" }}>
        {title}
      </DialogTitle>
      <DialogContent>
        {message && (
          <DialogContentText id={descriptionId} sx={{ mb: 2 }}>
            {message}
          </DialogContentText>
        )}
        {serverError && (
          <DialogContentText
            sx={{ color: "error.main", mb: 2 }}
            role="alert"
          >
            {serverError}
          </DialogContentText>
        )}
        <TextField
          label={label}
          fullWidth
          multiline
          minRows={3}
          required={required}
          disabled={loading || isSubmitting}
          error={!!errors.value}
          helperText={errors.value?.message}
          slotProps={{ htmlInput: { maxLength: 2000 } }}
          {...register("value")}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button
          onClick={handleClose}
          disabled={loading || isSubmitting}
          sx={{ color: "text.secondary" }}
        >
          {t("common.cancel")}
        </Button>
        <Button
          variant="contained"
          color={confirmColor}
          disabled={loading || isSubmitting}
          sx={{ minWidth: 110 }}
          onClick={handleSubmit(handleFormSubmit)}
        >
          {loading || isSubmitting ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            confirmLabel
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
