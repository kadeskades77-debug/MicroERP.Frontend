import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { useTranslation } from "../app/i18n";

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

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle
        sx={{
          fontWeight: 600,
          fontSize: "1.125rem",
        }}
      >
        {title}
      </DialogTitle>

      <DialogContent>
        <DialogContentText sx={{ mb: itemName ? 1 : 0 }}>
          {message}
        </DialogContentText>
        {itemName && (
          <DialogContentText
            sx={{ fontWeight: 600, color: "text.primary" }}
          >
            {itemName}
          </DialogContentText>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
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
          sx={{ minWidth: 100 }}
        >
          {loading ? "..." : (confirmLabel ?? title)}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
