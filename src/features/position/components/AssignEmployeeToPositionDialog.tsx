import {
  Alert,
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
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { useAssignPosition } from "../../employee/hooks/useAssignPosition";
import {
  getLocalizedName,
  type LookupDto,
} from "../../employee/types/employee.types";
import { positionKeys } from "../query-keys";

interface AssignEmployeeToPositionDialogProps {
  open: boolean;
  positionId: number;
  positionName: string;
  assignedEmployeeIds: number[];
  onClose: () => void;
}

export function AssignEmployeeToPositionDialog({
  open,
  positionId,
  positionName,
  assignedEmployeeIds,
  onClose,
}: AssignEmployeeToPositionDialogProps) {
  const { t, language } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const queryClient = useQueryClient();
  const assignPosition = useAssignPosition();
  const { data: employeeLookupData, isLoading: employeesLoading } =
    useEmployeeLookup();
  const employees = employeeLookupData?.data ?? [];

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number>(0);

  const availableEmployees = employees.filter(
    (emp: LookupDto) => !assignedEmployeeIds.includes(Number(emp.value)),
  );

  function handleClose() {
    setSelectedEmployeeId(0);
    onClose();
  }

  function handleAssign() {
    if (!selectedEmployeeId) return;

    assignPosition.mutate(
      { positionId, employeeId: selectedEmployeeId },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("position.assignEmployeeSuccess"));
            void queryClient.invalidateQueries({
              queryKey: positionKeys.employees(positionId),
            });
            void queryClient.invalidateQueries({
              queryKey: positionKeys.detail(positionId),
            });
            handleClose();
          } else {
            showError(result.message || t("position.assignEmployeeError"));
          }
        },
        onError: () => {
          showError(t("position.assignEmployeeError"));
        },
      },
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 600 }}>
        {t("position.assignEmployee")}
      </DialogTitle>
      <DialogContent>
        <Typography
          variant="body2"
          sx={{ mb: 2, color: "text.secondary" }}
        >
          {t("position.assignEmployeeDescription")}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, mb: 2 }}>
          {positionName}
        </Typography>

        <FormControl fullWidth sx={{ mt: 1 }} error={assignPosition.isError}>
          <InputLabel>{t("position.selectEmployee")}</InputLabel>
          <Select
            value={selectedEmployeeId}
            label={t("position.selectEmployee")}
            disabled={employeesLoading}
            onChange={(e) => setSelectedEmployeeId(Number(e.target.value))}
          >
            <MenuItem value={0}>
              <em>{t("position.selectEmployeePlaceholder")}</em>
            </MenuItem>
            {availableEmployees.map((emp) => (
              <MenuItem key={emp.value} value={Number(emp.value)}>
                {getLocalizedName(emp, language)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {assignPosition.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {assignPosition.error?.message || t("position.assignEmployeeError")}
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={handleClose} sx={{ color: "text.secondary" }}>
          {t("common.cancel")}
        </Button>
        <Button
          variant="contained"
          onClick={handleAssign}
          disabled={assignPosition.isPending || !selectedEmployeeId}
        >
          {assignPosition.isPending ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            t("position.assignEmployee")
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
