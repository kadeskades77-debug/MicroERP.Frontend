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
import { useDepartmentLookup } from "../hooks/useDepartmentLookup";
import { useTransferEmployee } from "../hooks/useTransferEmployee";
import { getLocalizedName } from "../types/employee.types";

interface TransferEmployeeDialogProps {
  open: boolean;
  employeeId: number;
  employeeName: string;
  onClose: () => void;
}

export function TransferEmployeeDialog({
  open,
  employeeId,
  employeeName,
  onClose,
}: TransferEmployeeDialogProps) {
  const { t, language } = useTranslation();
  const { showError } = useSnackbar();
  const transferEmployee = useTransferEmployee();
  const { data: departmentLookupData, isLoading: departmentsLoading } =
    useDepartmentLookup();
  const departments = departmentLookupData?.data ?? [];

  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number>(0);
  const titleId = useId();
  const descriptionId = useId();

  function handleClose() {
    if (transferEmployee.isPending) return;
    setSelectedDepartmentId(0);
    onClose();
  }

  function handleConfirm() {
    if (!selectedDepartmentId || transferEmployee.isPending) return;
    transferEmployee.mutate(
      { id: employeeId, data: { departmentId: selectedDepartmentId } },
      {
        onSuccess: (result) => {
          if (result.success) {
            handleClose();
          } else {
            showError(result.message || t("employee.transferError"));
          }
        },
        onError: (error) => {
          showError(
            getApiErrorMessage(error, t("employee.transferError")),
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
      <DialogTitle id={titleId} sx={{ fontWeight: 600 }}>{t("employee.transferToDepartment")}</DialogTitle>
      <DialogContent>
        <Typography
          id={descriptionId}
          variant="body2"
          sx={{ mb: 2, color: "text.secondary" }}
        >
          {t("employee.confirmTransfer")}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
          {employeeName}
        </Typography>
        <FormControl fullWidth>
          <InputLabel>{t("employee.selectDepartment")}</InputLabel>
          <Select
            value={selectedDepartmentId}
            label={t("employee.selectDepartment")}
            disabled={departmentsLoading}
            onChange={(e) => setSelectedDepartmentId(Number(e.target.value))}
          >
            <MenuItem value={0} disabled>
              <em>{t("employee.selectDepartment")}</em>
            </MenuItem>
            {departments.map((d) => (
              <MenuItem key={d.value} value={Number(d.value)}>
                {getLocalizedName(d, language)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button
          onClick={handleClose}
          disabled={transferEmployee.isPending}
          sx={{ color: "text.secondary" }}
        >
          {t("common.cancel")}
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={!selectedDepartmentId || transferEmployee.isPending}
        >
          {transferEmployee.isPending ? <CircularProgress size={20} color="inherit" /> : t("employee.transferEmployee")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
