import { useMemo } from "react";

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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useTranslation } from "../../../app/i18n";
import {
  rejectLeaveSchema,
  type RejectLeaveFormData,
} from "../schemas/leaveSchemas";

interface RejectCarryForwardDialogProps {
  open: boolean;
  /** Displayed in the dialog so the approver knows which row is rejected. */
  itemName?: string;
  onConfirm: (rejectionReason: string) => void;
  onCancel: () => void;
  loading: boolean;
}

export function RejectCarryForwardDialog({
  open,
  itemName,
  onConfirm,
  onCancel,
  loading,
}: RejectCarryForwardDialogProps) {
  const { t } = useTranslation();
  const schema = useMemo(() => rejectLeaveSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RejectLeaveFormData>({
    resolver: zodResolver(schema),
  });

  function handleClose() {
    reset();
    onCancel();
  }

  function onSubmit(data: RejectLeaveFormData) {
    const reason = data.rejectionReason.trim();
    if (!reason) return;
    onConfirm(reason);
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-busy={loading}
    >
      <DialogTitle sx={{ fontWeight: 600 }}>
        {t("carryForward.rejectTitle")}
      </DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 1 }}>
          {t("carryForward.rejectDescription")}
        </DialogContentText>
        {itemName && (
          <DialogContentText
            sx={{ mb: 1, fontWeight: 600, color: "text.primary" }}
          >
            {itemName}
          </DialogContentText>
        )}
        <TextField
          {...register("rejectionReason")}
          label={t("leave.rejectionReason")}
          multiline
          rows={3}
          fullWidth
          slotProps={{ htmlInput: { maxLength: 500 } }}
          error={!!errors.rejectionReason}
          helperText={
            errors.rejectionReason?.message ??
            t("common.stringMax", { max: "500" })
          }
          disabled={loading}
          sx={{ mt: 1 }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button
          onClick={handleClose}
          disabled={loading}
          sx={{ color: "text.secondary" }}
        >
          {t("common.cancel")}
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={handleSubmit(onSubmit)}
          disabled={loading}
        >
          {loading ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            t("common.reject")
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
