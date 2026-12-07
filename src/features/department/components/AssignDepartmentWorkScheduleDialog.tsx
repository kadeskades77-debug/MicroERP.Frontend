import { useId, useState } from "react";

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

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useUpdateDepartmentEmployeesWorkSchedule } from "../../employee/hooks/useUpdateDepartmentEmployeesWorkSchedule";
import { useWorkSchedules } from "../../work-schedule/hooks/useWorkSchedules";

interface AssignDepartmentWorkScheduleDialogProps {
  open: boolean;
  departmentId: number;
  departmentName: string;
  onClose: () => void;
}

export function AssignDepartmentWorkScheduleDialog({
  open,
  departmentId,
  departmentName,
  onClose,
}: AssignDepartmentWorkScheduleDialogProps) {
  const { t } = useTranslation();
  const { showSuccess, showError } = useSnackbar();
  const { data: workSchedules = [] } = useWorkSchedules();
  const assignMutation = useUpdateDepartmentEmployeesWorkSchedule();

  const [selectedScheduleId, setSelectedScheduleId] = useState<number>(0);
  const titleId = useId();
  const descriptionId = useId();

  function handleClose() {
    setSelectedScheduleId(0);
    onClose();
  }

  function handleConfirm() {
    if (!selectedScheduleId) return;

    assignMutation.mutate(
      { departmentId, workScheduleId: selectedScheduleId },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("department.assignWorkScheduleSuccess"));
            handleClose();
          } else {
            showError(result.message || t("department.assignWorkScheduleError"));
          }
        },
        onError: () => {
          showError(t("department.assignWorkScheduleError"));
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
      <DialogTitle id={titleId} sx={{ fontWeight: 600 }}>
        {t("department.assignWorkScheduleTitle")}
      </DialogTitle>
      <DialogContent>
        <Typography
          id={descriptionId}
          variant="body2"
          sx={{ mb: 2, color: "text.secondary" }}
        >
          {t("department.assignWorkScheduleDescription")}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, mb: 2 }}>
          {departmentName}
        </Typography>
        <FormControl fullWidth>
          <InputLabel>{t("employee.selectWorkSchedule")}</InputLabel>
          <Select
            value={selectedScheduleId}
            label={t("employee.selectWorkSchedule")}
            onChange={(e) => setSelectedScheduleId(Number(e.target.value))}
          >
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
          disabled={!selectedScheduleId || assignMutation.isPending}
        >
          {assignMutation.isPending ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            t("common.save")
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
