import {
  Box,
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
import { ConfirmDialog } from "../../../components";
import { useTransferDepartmentManager } from "../hooks/useTransferDepartmentManager";
import { useDepartments } from "../hooks/useDepartments";
import { getLocalizedName } from "../types/department.types";
import { useQueryClient } from "@tanstack/react-query";
import { departmentKeys } from "../query-keys";
import { employeeKeys } from "../../employee/query-keys";
import { AssignManagerDialog } from "./AssignManagerDialog";
import { AssignPositionDialog } from "../../employee/components/AssignPositionDialog";

interface TransferManagerDialogProps {
  open: boolean;
  managerEmployeeId: number;
  managerName: string;
  currentDepartmentId: number;
  currentDepartmentName: string;
  onClose: () => void;
}

export function TransferManagerDialog({
  open,
  managerEmployeeId,
  managerName,
  currentDepartmentId,
  currentDepartmentName,
  onClose,
}: TransferManagerDialogProps) {
  const { t, language } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const queryClient = useQueryClient();
  const transferManager = useTransferDepartmentManager();
  const { data: deptData, isLoading: deptsLoading } = useDepartments();

  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | "">("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [assignPreviousOpen, setAssignPreviousOpen] = useState(false);
  const [assignPositionOpen, setAssignPositionOpen] = useState(false);
  const titleId = useId();
  const descriptionId = useId();

  const departments = (deptData?.data ?? []).filter(
    (d) => d.id !== currentDepartmentId && d.isActive,
  );

  function handleClose() {
    setSelectedDepartmentId("");
    setConfirmOpen(false);
    setAssignPreviousOpen(false);
    setAssignPositionOpen(false);
    onClose();
  }

  function handleSubmit() {
    if (!selectedDepartmentId) return;
    setConfirmOpen(true);
  }

  function handleConfirmTransfer() {
    if (!selectedDepartmentId) return;

    transferManager.mutate(
      {
        managerEmployeeId,
        data: { departmentId: Number(selectedDepartmentId) },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("department.transferManagerSuccess"));
            void queryClient.invalidateQueries({
              queryKey: departmentKeys.all,
            });
            void queryClient.invalidateQueries({
              queryKey: employeeKeys.detail(managerEmployeeId),
            });
            void queryClient.invalidateQueries({
              queryKey: employeeKeys.lists(),
            });
            setConfirmOpen(false);
            setAssignPreviousOpen(true);
          } else {
            showError(result.message || t("department.transferManagerError"));
          }
        },
        onError: () => {
          showError(t("department.transferManagerError"));
        },
      },
    );
  }

  function handleAssignPreviousClose() {
    setAssignPreviousOpen(false);
    setAssignPositionOpen(true);
  }

  return (
    <>
      <Dialog
        open={open && !assignPreviousOpen && !assignPositionOpen}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <DialogTitle id={titleId} sx={{ fontWeight: 600 }}>
          {t("department.transferManagerTitle")}
        </DialogTitle>
        <DialogContent>
          <Typography
            id={descriptionId}
            variant="body2"
            sx={{ mb: 2, color: "text.secondary" }}
          >
            {t("department.transferManagerSubtitle")}
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {managerName}
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {currentDepartmentName}
            </Typography>
          </Box>

          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>{t("department.selectTargetDepartment")}</InputLabel>
            <Select
              value={selectedDepartmentId}
              label={t("department.selectTargetDepartment")}
              disabled={deptsLoading || transferManager.isPending}
              onChange={(e) => setSelectedDepartmentId(Number(e.target.value) || "")}
            >
              {departments.map((dept) => (
                <MenuItem key={dept.id} value={dept.id}>
                  {getLocalizedName(dept, language)} ({dept.code})
                </MenuItem>
              ))}
            </Select>
            {deptsLoading && (
              <FormHelperText>{t("common.loading")}</FormHelperText>
            )}
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={handleClose} sx={{ color: "text.secondary" }}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={
              transferManager.isPending ||
              !selectedDepartmentId
            }
          >
            {transferManager.isPending ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("department.transferManager")
            )}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        title={t("department.transferConfirm")}
        message={t("department.transferConfirmMessage")}
        confirmLabel={t("department.transferConfirm")}
        confirmColor="warning"
        loading={transferManager.isPending}
        onConfirm={handleConfirmTransfer}
        onCancel={() => setConfirmOpen(false)}
      />

      {assignPreviousOpen && (
        <AssignManagerDialog
          open={assignPreviousOpen}
          departmentId={currentDepartmentId}
          departmentName={currentDepartmentName}
          onClose={handleAssignPreviousClose}
        />
      )}

      {assignPositionOpen && (
        <AssignPositionDialog
          open={assignPositionOpen}
          employeeId={managerEmployeeId}
          employeeName={managerName}
          currentPositionId={null}
          currentPositionName={null}
          onClose={handleClose}
        />
      )}
    </>
  );
}
