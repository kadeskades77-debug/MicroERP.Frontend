import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { useId } from "react";

import { useTranslation } from "../app/i18n";
import { typeScale } from "../app/theme/tokens";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  itemName?: string;
  confirmLabel?: string;
  confirmColor?: "error" | "warning" | "primary" | "success";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  itemName,
  confirmLabel,
  confirmColor = "error",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { t } = useTranslation();
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onCancel}
      maxWidth="xs"
      fullWidth
      aria-busy={loading}
      aria-labelledby={titleId}
      aria-describedby={message ? descriptionId : undefined}
    >
      <DialogTitle
        id={titleId}
        sx={{
          fontWeight: typeScale.section.fontWeight,
          fontSize: typeScale.section.fontSize,
        }}
      >
        {title}
      </DialogTitle>

      <DialogContent>
        <DialogContentText
          id={descriptionId}
          sx={{ mb: itemName ? 1 : 0 }}
        >
          {message}
        </DialogContentText>
        {itemName && (
          <DialogContentText
            sx={{
              fontWeight: typeScale.section.fontWeight,
              color: "text.primary",
            }}
          >
            {itemName}
          </DialogContentText>
        )}
      </DialogContent>

      <DialogActions>
        <Button
          onClick={onCancel}
          disabled={loading}
          sx={{ color: "text.secondary" }}
        >
          {t("common.cancel")}
        </Button>
        <Button
          onClick={onConfirm}
          color={confirmColor}
          variant="contained"
          disabled={loading}
          startIcon={
            loading ? <CircularProgress size={16} color="inherit" /> : undefined
          }
          sx={{ minWidth: 100 }}
        >
          {confirmLabel ?? title}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
