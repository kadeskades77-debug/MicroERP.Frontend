import { useMemo } from "react";

import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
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

interface RejectLeaveDialogProps {
  open: boolean;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
  loading: boolean;
}

export function RejectLeaveDialog({
  open,
  onConfirm,
  onCancel,
  loading,
}: RejectLeaveDialogProps) {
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
    onConfirm(data.rejectionReason);
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 600 }}>
        {t("leave.rejectTitle")}
      </DialogTitle>
      <DialogContent>
        <TextField
          {...register("rejectionReason")}
          label={t("leave.rejectionReason")}
          multiline
          rows={3}
          fullWidth
          error={!!errors.rejectionReason}
          helperText={errors.rejectionReason?.message}
          sx={{ mt: 1 }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={handleClose} sx={{ color: "text.secondary" }}>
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
            t("leave.reject")
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
