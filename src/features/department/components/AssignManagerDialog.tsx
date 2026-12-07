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
import { useId, useState } from "react";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AssignPositionDialog } from "../../employee/components/AssignPositionDialog";
import { useEmployee } from "../../employee/hooks/useEmployee";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { getLocalizedName } from "../../employee/types/employee.types";
import { useAssignDepartmentManager } from "../hooks/useAssignDepartmentManager";
import { useDepartments } from "../hooks/useDepartments";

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
  const assignManager = useAssignDepartmentManager();
  const { data: employeeData, isLoading: employeesLoading } = useEmployeeLookup();
  const { data: departmentData } = useDepartments();

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | "">("");
  const [confirmationState, setConfirmationState] = useState<{
    message: string;
    employeeCurrentDepartmentId: number;
    employeeCurrentDepartmentName: string;
  } | null>(null);
  const [assignPositionOpen, setAssignPositionOpen] = useState(false);
  const [assignedEmployeeId, setAssignedEmployeeId] = useState<number | null>(null);
  const [assignedEmployeeName, setAssignedEmployeeName] = useState("");

  const employeeDetailQuery = useEmployee(Number(selectedEmployeeId) || 0);
  const titleId = useId();
  const descriptionId = useId();

  const employees = employeeData?.data ?? [];
  const departments = departmentData?.data ?? [];

  function handleClose() {
    setSelectedEmployeeId("");
    setConfirmationState(null);
    setAssignPositionOpen(false);
    setAssignedEmployeeId(null);
    setAssignedEmployeeName("");
    onClose();
  }

  function handleInitialSubmit() {
    if (!selectedEmployeeId) return;

    const employeeId = Number(selectedEmployeeId);

    assignManager.mutate(
      {
        departmentId,
        data: {
          managerEmployeeId: employeeId,
        },
      },
      {
        onSuccess: async (result) => {
          if (result.success) {
            if (
              "requiresConfirmation" in result &&
              result.requiresConfirmation
            ) {
              const detailResult =
                employeeDetailQuery.data ??
                (await employeeDetailQuery.refetch()).data;
              const employee = detailResult?.data ?? null;

              const employeeDeptId = departments.find(
                (dept) => dept.code === employee?.departmentCode,
              )?.id;

              if (!employeeDeptId) {
                showError(t("department.assignManagerError"));
                return;
              }

              setConfirmationState({
                message:
                  result.message || t("department.transferConfirmMessage"),
                employeeCurrentDepartmentId: employeeDeptId,
                employeeCurrentDepartmentName: employee?.departmentName ?? "",
              });
            } else {
              showSuccess(t("department.assignManagerSuccess"));
              const empName =
                employees.find((e) => e.value === String(employeeId))?.text ??
                "";
              setAssignedEmployeeId(employeeId);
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
  }

  function handleConfirmSubmit() {
    if (!confirmationState || !selectedEmployeeId) return;

    const employeeId = Number(selectedEmployeeId);

    assignManager.mutate(
      {
        departmentId,
        data: {
          managerEmployeeId: employeeId,
          employeeCurrentDepartmentId:
            confirmationState.employeeCurrentDepartmentId,
        },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("department.assignManagerSuccess"));
            setAssignedEmployeeId(employeeId);
            setAssignedEmployeeName(
              employees.find((e) => e.value === String(employeeId))?.text ??
                "",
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

  const isPending = assignManager.isPending || employeeDetailQuery.isFetching;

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
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <DialogTitle id={titleId} sx={{ fontWeight: 600 }}>
        {t("department.assignManagerTitle")}
      </DialogTitle>
      <DialogContent>
        <Typography
          id={descriptionId}
          variant="body2"
          sx={{ mb: 2, color: "text.secondary" }}
        >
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
