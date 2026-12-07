import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import { useId, useState } from "react";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { typeScale } from "../../../app/theme/tokens";
import { useTicketWorkflow } from "../hooks/useTicketWorkflow";
import {
  getPriorityLabel,
  TicketPriority,
} from "../types/ticket.types";

interface ChangeTicketPriorityDialogProps {
  open: boolean;
  ticketId: number;
  ticketNumber: string;
  currentPriority: TicketPriority;
  onClose: () => void;
}

export function ChangeTicketPriorityDialog({
  open,
  ticketId,
  ticketNumber,
  currentPriority,
  onClose,
}: ChangeTicketPriorityDialogProps) {
  const { t } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const { changePriority } = useTicketWorkflow();

  const [selectedPriority, setSelectedPriority] =
    useState<TicketPriority>(currentPriority);
  const [prevOpen, setPrevOpen] = useState(open);
  const titleId = useId();
  const descriptionId = useId();

  if (open !== prevOpen) {
    setPrevOpen(open);
    setSelectedPriority(currentPriority);
  }

  const isSamePriority = selectedPriority === currentPriority;
  const canConfirm = !isSamePriority && !changePriority.isPending;

  function handleClose() {
    if (changePriority.isPending) return;
    setSelectedPriority(currentPriority);
    onClose();
  }

  function handleConfirm() {
    if (!canConfirm) return;

    changePriority.mutate(
      { ticketId, priority: selectedPriority },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("ticket.changePrioritySuccess"));
            setSelectedPriority(currentPriority);
            onClose();
          } else {
            showError(
              result.message || t("ticket.changePriorityError"),
            );
          }
        },
        onError: () => {
          showError(t("ticket.changePriorityError"));
        },
      },
    );
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <DialogTitle
        id={titleId}
        sx={{
          fontWeight: typeScale.cardTitle.fontWeight,
          fontSize: "1.125rem",
        }}
      >
        {t("ticket.changePriority")}
      </DialogTitle>

      <DialogContent>
        <DialogContentText id={descriptionId} sx={{ mb: 1 }}>
          {t("ticket.confirmChangePriority")}
        </DialogContentText>
        <DialogContentText
          sx={{
            fontWeight: typeScale.cardTitle.fontWeight,
            color: "text.primary",
            mb: 2,
          }}
        >
          {ticketNumber}
        </DialogContentText>

        <Typography
          variant="body2"
          sx={{ mb: 0.5, color: "text.secondary" }}
        >
          {t("ticket.priority")}:
          <strong> {getPriorityLabel(currentPriority, t)}</strong>
        </Typography>

        <FormControl fullWidth sx={{ mt: 1 }}>
          <InputLabel>{t("ticket.changePriority")}</InputLabel>
          <Select
            value={selectedPriority}
            label={t("ticket.changePriority")}
            disabled={changePriority.isPending}
            onChange={(e) =>
              setSelectedPriority(e.target.value as TicketPriority)
            }
          >
            {Object.values(TicketPriority).map((priority) => (
              <MenuItem
                key={priority}
                value={priority}
                disabled={priority === currentPriority}
              >
                {getPriorityLabel(priority, t)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button
          onClick={handleClose}
          disabled={changePriority.isPending}
          sx={{ color: "text.secondary" }}
        >
          {t("common.cancel")}
        </Button>
        <Button
          onClick={handleConfirm}
          color="warning"
          variant="contained"
          disabled={!canConfirm}
          sx={{ minWidth: 120 }}
        >
          {changePriority.isPending ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            t("ticket.changePriority")
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
