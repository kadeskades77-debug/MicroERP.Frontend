import {
  Alert,
  Box,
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
import { useId, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { useEmployees } from "../../employee/hooks/useEmployees";
import { useAssignPosition } from "../../employee/hooks/useAssignPosition";
import {
  getLocalizedName,
  type LookupDto,
} from "../../employee/types/employee.types";
import { employeeKeys } from "../../employee/query-keys";
import { getApiErrorMessage } from "../../../services/api/apiError";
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
  const { data: employeeListData } = useEmployees();
  const employees = employeeLookupData?.data ?? [];

  const departmentByEmployeeId = useMemo(() => {
    const map = new Map<number, string>();

    for (const employee of employeeListData?.data ?? []) {
      map.set(employee.id, employee.departmentName);
    }

    return map;
  }, [employeeListData]);

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number>(0);
  const titleId = useId();
  const descriptionId = useId();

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
            void queryClient.invalidateQueries({
              queryKey: employeeKeys.all,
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
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <DialogTitle id={titleId} sx={{ fontWeight: 600 }}>
        {t("position.assignEmployee")}
      </DialogTitle>
      <DialogContent>
        <Typography
          id={descriptionId}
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
            {availableEmployees.map((emp) => {
              const employeeName = getLocalizedName(emp, language);
              const departmentName = departmentByEmployeeId.get(
                Number(emp.value),
              );

              return (
                <MenuItem key={emp.value} value={Number(emp.value)}>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      minWidth: 0,
                      width: "100%",
                    }}
                  >
                    <Typography variant="body2">{employeeName}</Typography>
                    {departmentName && (
                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.secondary",
                          fontSize: "0.75rem",
                        }}
                      >
                        {departmentName}
                      </Typography>
                    )}
                  </Box>
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>

        {assignPosition.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {getApiErrorMessage(
              assignPosition.error,
              t("position.assignEmployeeError"),
            )}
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
