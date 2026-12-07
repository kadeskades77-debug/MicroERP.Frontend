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
import { useState } from "react";

import { useTranslation } from "../../../app/i18n";

interface RejectOvertimeDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  requireReason?: boolean;
  loading?: boolean;
  onCancel: () => void;
  onSubmit: (reason: string) => void;
}

export function RejectOvertimeDialog({
  open,
  title,
  description,
  confirmLabel,
  requireReason = true,
  loading = false,
  onCancel,
  onSubmit,
}: RejectOvertimeDialogProps) {
  const { t } = useTranslation();
  const [reason, setReason] = useState("");
  const [showError, setShowError] = useState(false);

  const handleSubmit = () => {
    const trimmed = reason.trim();

    if (requireReason && !trimmed) {
      setShowError(true);
      return;
    }

    setShowError(false);
    onSubmit(trimmed);
  };

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onCancel}
      maxWidth="sm"
      fullWidth
      aria-busy={loading}
    >
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        {description && <DialogContentText sx={{ mb: 1 }}>{description}</DialogContentText>}
        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={3}
          label={t("attendance.overtime.reason")}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          error={showError}
          helperText={showError ? t("common.required") : undefined}
          disabled={loading}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} disabled={loading} sx={{ color: "text.secondary" }}>
          {t("common.cancel")}
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={handleSubmit}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
          sx={{ minWidth: 110 }}
        >
          {confirmLabel ?? t("common.reject")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
