import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import { useState } from "react";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAssignDepartmentManager } from "../hooks/useAssignDepartmentManager";
import { useEmployeeLookup } from "../hooks/useEmployeeLookup";
import { getLocalizedName } from "../../employee/types/employee.types";
import { useQueryClient } from "@tanstack/react-query";
import { departmentKeys } from "../query-keys";
import { employeeKeys } from "../../employee/query-keys";
import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import { AssignPositionDialog } from "../../employee/components/AssignPositionDialog";

interface EmployeeDetailDto {
  id: number;
  departmentId: number;
  departmentName: string;
}

interface AssignManagerDialogProps {
  open: boolean;
  departmentId: number;
  departmentName: string;
  onClose: () => void;
}

export function AssignManagerDialog({
  open,
  departmentId,
  departmentName,
  onClose,
}: AssignManagerDialogProps) {
  const { t, language } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const queryClient = useQueryClient();
  const assignManager = useAssignDepartmentManager();
  const { data: employeeData, isLoading: employeesLoading } = useEmployeeLookup();

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | "">("");
  const [confirmationState, setConfirmationState] = useState<{
    message: string;
    employeeCurrentDepartmentId: number;
    employeeCurrentDepartmentName: string;
  } | null>(null);
  const [fetchingEmployee, setFetchingEmployee] = useState(false);
  const [assignPositionOpen, setAssignPositionOpen] = useState(false);
  const [assignedEmployeeId, setAssignedEmployeeId] = useState<number | null>(null);
  const [assignedEmployeeName, setAssignedEmployeeName] = useState("");

  const employees = employeeData?.data ?? [];

  function handleClose() {
    setSelectedEmployeeId("");
    setConfirmationState(null);
    setAssignPositionOpen(false);
    setAssignedEmployeeId(null);
    setAssignedEmployeeName("");
    onClose();
  }

  async function handleInitialSubmit() {
    if (!selectedEmployeeId) return;

    setFetchingEmployee(true);
    try {
      const response = await apiClient.get<ApiResult<EmployeeDetailDto>>(
        `/Employee/${selectedEmployeeId}`,
      );
      const employeeDept = response.data.data?.departmentId;
      setFetchingEmployee(false);

      if (!employeeDept) {
        showError(t("department.assignManagerError"));
        return;
      }

      assignManager.mutate(
        {
          departmentId,
          data: {
            managerEmployeeId: Number(selectedEmployeeId),
          },
        },
        {
          onSuccess: (result) => {
            if (result.success) {
              if (result.requiresConfirmation) {
                setConfirmationState({
                  message: result.message || t("department.transferConfirmMessage"),
                  employeeCurrentDepartmentId: employeeDept,
                  employeeCurrentDepartmentName: response.data.data?.departmentName ?? "",
                });
              } else {
                showSuccess(t("department.assignManagerSuccess"));
                void queryClient.invalidateQueries({
                  queryKey: departmentKeys.detail(departmentId),
                });
                void queryClient.invalidateQueries({
                  queryKey: departmentKeys.lists(),
                });
                void queryClient.invalidateQueries({
                  queryKey: employeeKeys.detail(Number(selectedEmployeeId)),
                });
                void queryClient.invalidateQueries({
                  queryKey: employeeKeys.lists(),
                });
                const empName = employees.find((e) => e.value === String(selectedEmployeeId))?.text ?? "";
                setAssignedEmployeeId(Number(selectedEmployeeId));
                setAssignedEmployeeName(empName);
                setAssignPositionOpen(true);
              }
            } else {
              showError(result.message || t("department.assignManagerError"));
            }
          },
          onError: () => {
            showError(t("department.assignManagerError"));
          },
        },
      );
    } catch {
      setFetchingEmployee(false);
      showError(t("department.assignManagerError"));
    }
  }

  function handleConfirmSubmit() {
    if (!confirmationState) return;

    assignManager.mutate(
      {
        departmentId,
        data: {
          managerEmployeeId: confirmationState.employeeCurrentDepartmentId,
          employeeCurrentDepartmentId: confirmationState.employeeCurrentDepartmentId,
        },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("department.assignManagerSuccess"));
            void queryClient.invalidateQueries({
              queryKey: departmentKeys.detail(departmentId),
            });
            void queryClient.invalidateQueries({
              queryKey: departmentKeys.lists(),
            });
            void queryClient.invalidateQueries({
              queryKey: employeeKeys.detail(confirmationState.employeeCurrentDepartmentId),
            });
            void queryClient.invalidateQueries({
              queryKey: employeeKeys.lists(),
            });
            setAssignedEmployeeId(confirmationState.employeeCurrentDepartmentId);
            setAssignedEmployeeName(
              employees.find((e) => e.value === String(confirmationState.employeeCurrentDepartmentId))?.text ?? "",
            );
            setConfirmationState(null);
            setAssignPositionOpen(true);
          } else {
            showError(result.message || t("department.assignManagerError"));
          }
        },
        onError: () => {
          showError(t("department.assignManagerError"));
        },
      },
    );
  }

  function handleAssignPositionClose() {
    setAssignPositionOpen(false);
    setAssignedEmployeeId(null);
    setAssignedEmployeeName("");
    onClose();
  }

  const isPending = assignManager.isPending || fetchingEmployee;

  if (assignPositionOpen && assignedEmployeeId) {
    return (
      <AssignPositionDialog
        open={assignPositionOpen}
        employeeId={assignedEmployeeId}
        employeeName={assignedEmployeeName}
        currentPositionId={null}
        currentPositionName={null}
        onClose={handleAssignPositionClose}
      />
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 600 }}>
        {t("department.assignManagerTitle")}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ mb: 2, color: "text.secondary" }}>
          {t("department.assignManagerSubtitle")}
        </Typography>

        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
          {departmentName}
        </Typography>

        {confirmationState && (
          <Alert severity="warning" sx={{ mt: 2, mb: 1 }}>
            <Typography variant="body2">
              {confirmationState.message}
            </Typography>
          </Alert>
        )}

        <FormControl fullWidth error={false} sx={{ mt: 2 }}>
          <InputLabel>{t("department.selectEmployee")}</InputLabel>
          <Select
            value={selectedEmployeeId}
            label={t("department.selectEmployee")}
            disabled={employeesLoading || isPending || !!confirmationState}
            onChange={(e) => setSelectedEmployeeId(Number(e.target.value) || "")}
          >
            {employees.map((emp) => (
              <MenuItem key={emp.value} value={Number(emp.value)}>
                {getLocalizedName(emp, language)}
              </MenuItem>
            ))}
          </Select>
          {employeesLoading && (
            <FormHelperText>{t("common.loading")}</FormHelperText>
          )}
        </FormControl>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={handleClose} sx={{ color: "text.secondary" }}>
          {t("common.cancel")}
        </Button>
        {confirmationState ? (
          <Button
            variant="contained"
            color="warning"
            onClick={handleConfirmSubmit}
            disabled={assignManager.isPending}
          >
            {assignManager.isPending ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("department.transferConfirm")
            )}
          </Button>
        ) : (
          <Button
            variant="contained"
            onClick={handleInitialSubmit}
            disabled={isPending || !selectedEmployeeId}
          >
            {isPending ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("common.save")
            )}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
