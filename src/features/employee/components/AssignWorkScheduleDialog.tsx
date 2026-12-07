import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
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
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useUpdateEmployeeWorkSchedule } from "../hooks/useUpdateEmployeeWorkSchedule";

interface AssignWorkScheduleDialogProps {
  open: boolean;
  employeeId: number;
  employeeName: string;
  currentScheduleId?: number | null;
  currentScheduleName?: string | null;
  workSchedules: Array<{ id: number; name: string }>;
  onClose: () => void;
}

export function AssignWorkScheduleDialog({
  open,
  employeeId,
  employeeName,
  currentScheduleId,
  currentScheduleName,
  workSchedules,
  onClose,
}: AssignWorkScheduleDialogProps) {
  const { t } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const assignSchedule = useUpdateEmployeeWorkSchedule();

  const [selectedScheduleId, setSelectedScheduleId] = useState<number>(
    currentScheduleId ?? 0,
  );
  const titleId = useId();
  const descriptionId = useId();

  function handleClose() {
    if (assignSchedule.isPending) return;
    setSelectedScheduleId(currentScheduleId ?? 0);
    onClose();
  }

  function handleConfirm() {
    if (!selectedScheduleId || assignSchedule.isPending) return;
    assignSchedule.mutate(
      { id: employeeId, workScheduleId: selectedScheduleId },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("employee.assignScheduleSuccess"));
            handleClose();
          } else {
            showError(result.message || t("employee.assignScheduleError"));
          }
        },
        onError: (error) => {
          showError(
            getApiErrorMessage(error, t("employee.assignScheduleError")),
          );
        },
      },
    );
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <DialogTitle id={titleId} sx={{ fontWeight: 600 }}>{t("employee.assignWorkSchedule")}</DialogTitle>
      <DialogContent>
        <Typography
          id={descriptionId}
          variant="body2"
          sx={{ mb: 2, color: "text.secondary" }}
        >
          {t("employee.confirmAssignSchedule")}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
          {employeeName}
        </Typography>
        {currentScheduleName && (
          <Typography variant="body2" sx={{ mb: 2, color: "text.secondary" }}>
            {t("employee.currentWorkSchedule")}: <strong>{currentScheduleName}</strong>
          </Typography>
        )}
        <FormControl fullWidth>
          <InputLabel>{t("employee.selectWorkSchedule")}</InputLabel>
          <Select
            value={selectedScheduleId}
            label={t("employee.selectWorkSchedule")}
            onChange={(e) => setSelectedScheduleId(Number(e.target.value))}
          >
            <MenuItem value={0} disabled>
              <em>{t("employee.selectWorkSchedule")}</em>
            </MenuItem>
            {workSchedules.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {s.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={handleClose} sx={{ color: "text.secondary" }}>
          {t("common.cancel")}
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={!selectedScheduleId || selectedScheduleId === currentScheduleId || assignSchedule.isPending}
        >
          {assignSchedule.isPending ? <CircularProgress size={20} color="inherit" /> : t("common.save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
