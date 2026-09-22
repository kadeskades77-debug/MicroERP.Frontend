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
import { useState } from "react";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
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
  const { data: departmentLookupData } = useDepartmentLookup();
  const departments = departmentLookupData?.data ?? [];

  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number>(0);

  function handleClose() {
    setSelectedDepartmentId(0);
    onClose();
  }

  function handleConfirm() {
    if (!selectedDepartmentId) return;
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
        onError: () => { showError(t("employee.transferError")); },
      },
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 600 }}>{t("employee.transferToDepartment")}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ mb: 2, color: "text.secondary" }}>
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
            onChange={(e) => setSelectedDepartmentId(Number(e.target.value))}
          >
            {departments.map((d) => (
              <MenuItem key={d.value} value={Number(d.value)}>
                {getLocalizedName(d, language)}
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
          disabled={!selectedDepartmentId || transferEmployee.isPending}
        >
          {transferEmployee.isPending ? <CircularProgress size={20} color="inherit" /> : t("employee.transferEmployee")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
