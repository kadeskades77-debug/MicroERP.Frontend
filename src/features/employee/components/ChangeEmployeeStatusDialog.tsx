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
import { useUpdateEmployeeStatus } from "../hooks/useUpdateEmployeeStatus";
import {
  EMPLOYEE_STATUSES,
  type EmployeeStatus,
} from "../types/employee.types";
import { getEmployeeStatusLabel } from "../utils/employeeStatus";
import { getApiErrorMessage } from "../../../services/api/apiError";

interface ChangeEmployeeStatusDialogProps {
  open: boolean;
  employeeId: number;
  employeeName: string;
  currentStatus: EmployeeStatus;
  onClose: () => void;
}

export function ChangeEmployeeStatusDialog({
  open,
  employeeId,
  employeeName,
  currentStatus,
  onClose,
}: ChangeEmployeeStatusDialogProps) {
  const { t } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const changeStatus = useUpdateEmployeeStatus();

  const [selectedStatus, setSelectedStatus] = useState<EmployeeStatus | "">(
    currentStatus,
  );
  const [prevOpen, setPrevOpen] = useState(open);
  const titleId = useId();
  const descriptionId = useId();

  if (open !== prevOpen) {
    setPrevOpen(open);
    setSelectedStatus(currentStatus);
  }

  const isSameStatus = selectedStatus === currentStatus;
  const canConfirm =
    selectedStatus !== "" && !isSameStatus && !changeStatus.isPending;

  function handleClose() {
    if (changeStatus.isPending) return;
    setSelectedStatus(currentStatus);
    onClose();
  }

  function handleConfirm() {
    const status = selectedStatus;

    if (!canConfirm || status === "") return;

    changeStatus.mutate(
      { id: employeeId, data: { status } },
      {
        onSuccess: () => {
          showSuccess(t("employee.changeStatusSuccess"));
          setSelectedStatus(currentStatus);
          onClose();
        },
        onError: (error) => {
          showError(
            getApiErrorMessage(error, t("employee.changeStatusError")),
          );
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
      <DialogTitle id={titleId} sx={{ fontWeight: 600, fontSize: "1.125rem" }}>
        {t("employee.changeStatus")}
      </DialogTitle>

      <DialogContent>
        <DialogContentText id={descriptionId} sx={{ mb: 1 }}>
          {t("employee.confirmChangeStatus")}
        </DialogContentText>
        <DialogContentText
          sx={{ fontWeight: 600, color: "text.primary", mb: 2 }}
        >
          {employeeName}
        </DialogContentText>

        <Typography
          variant="body2"
          sx={{ mb: 0.5, color: "text.secondary" }}
        >
          {t("employee.status")}:
          <strong> {getEmployeeStatusLabel(currentStatus, t)}</strong>
        </Typography>

        <FormControl fullWidth sx={{ mt: 1 }}>
          <InputLabel>{t("employee.changeStatus")}</InputLabel>
          <Select
            value={selectedStatus}
            label={t("employee.changeStatus")}
            disabled={changeStatus.isPending}
            onChange={(e) =>
              setSelectedStatus(e.target.value as EmployeeStatus | "")
            }
          >
            {EMPLOYEE_STATUSES.map((status) => (
              <MenuItem
                key={status}
                value={status}
                disabled={status === currentStatus}
              >
                {getEmployeeStatusLabel(status, t)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button
          onClick={handleClose}
          disabled={changeStatus.isPending}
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
          {changeStatus.isPending ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            t("employee.changeStatus")
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
