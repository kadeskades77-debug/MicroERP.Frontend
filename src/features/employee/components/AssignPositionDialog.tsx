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
import { getApiErrorMessage } from "../../../services/api/apiError";
import { usePositionLookup } from "../hooks/usePositionLookup";
import { useAssignPosition } from "../hooks/useAssignPosition";
import { useRemovePosition } from "../hooks/useRemovePosition";
import { getLocalizedName } from "../types/employee.types";

interface AssignPositionDialogProps {
  open: boolean;
  employeeId: number;
  employeeName: string;
  currentPositionId: number | null;
  currentPositionName: string | null;
  onClose: () => void;
}

export function AssignPositionDialog({
  open,
  employeeId,
  employeeName,
  currentPositionId,
  currentPositionName,
  onClose,
}: AssignPositionDialogProps) {
  const { t, language } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const assignPosition = useAssignPosition();
  const removePosition = useRemovePosition();
  const { data: positionLookupData, isLoading: positionsLoading } =
    usePositionLookup();
  const positions = positionLookupData?.data ?? [];

  const [selectedPositionId, setSelectedPositionId] = useState<number>(
    currentPositionId ?? 0,
  );
  const [samePositionError, setSamePositionError] = useState(false);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);
  const titleId = useId();
  const descriptionId = useId();
  const removeTitleId = useId();
  const removeDescriptionId = useId();

  const hasPosition = currentPositionId != null && currentPositionId > 0;

  function handleClose() {
    setSelectedPositionId(currentPositionId ?? 0);
    setSamePositionError(false);
    setConfirmRemoveOpen(false);
    onClose();
  }

  function handleAssign() {
    if (!selectedPositionId) return;

    if (selectedPositionId === currentPositionId) {
      setSamePositionError(true);
      return;
    }

    setSamePositionError(false);
    assignPosition.mutate(
      { positionId: selectedPositionId, employeeId },
      {
        onSuccess: () => {
          showSuccess(t("employee.assignPositionSuccess"));
          handleClose();
        },
        onError: (error) => {
          showError(
            getApiErrorMessage(error, t("employee.assignPositionError")),
          );
        },
      },
    );
  }

  function handleRemoveConfirm() {
    if (!currentPositionId) return;

    removePosition.mutate(
      { positionId: currentPositionId, employeeId },
      {
        onSuccess: () => {
          showSuccess(t("employee.removePositionSuccess"));
          setConfirmRemoveOpen(false);
          handleClose();
        },
        onError: (error) => {
          showError(
            getApiErrorMessage(error, t("employee.removePositionError")),
          );
        },
      },
    );
  }

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <DialogTitle id={titleId} sx={{ fontWeight: 600 }}>
          {hasPosition
            ? t("employee.changePosition")
            : t("employee.assignPosition")}
        </DialogTitle>
        <DialogContent>
          <Typography
            id={descriptionId}
            variant="body2"
            sx={{ mb: 2, color: "text.secondary" }}
          >
            {hasPosition
              ? t("employee.confirmChangePosition")
              : t("employee.confirmAssignPosition")}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 2 }}>
            {employeeName}
          </Typography>

          {hasPosition && currentPositionName && (
            <Typography
              variant="body2"
              sx={{ mb: 0.5, color: "text.secondary" }}
            >
              {t("employee.currentPosition")}:
              <strong> {currentPositionName}</strong>
            </Typography>
          )}
          {hasPosition && !currentPositionName && (
            <Typography
              variant="body2"
              sx={{ mb: 0.5, color: "text.secondary" }}
            >
              {t("employee.currentPosition")}:
              <em> {t("employee.noPosition")}</em>
            </Typography>
          )}

          <FormControl fullWidth sx={{ mt: 2 }} error={samePositionError}>
            <InputLabel>{t("employee.selectPosition")}</InputLabel>
            <Select
              value={selectedPositionId}
              label={t("employee.selectPosition")}
              disabled={positionsLoading}
              onChange={(e) => {
                setSelectedPositionId(Number(e.target.value));
                setSamePositionError(false);
              }}
            >
              <MenuItem value={0}>
                <em>{t("employee.noPosition")}</em>
              </MenuItem>
              {positions.map((p) => (
                <MenuItem key={p.value} value={Number(p.value)}>
                  {getLocalizedName(p, language)}
                </MenuItem>
              ))}
            </Select>
            {samePositionError && (
              <FormHelperText>
                {t("employee.positionAlreadyAssigned")}
              </FormHelperText>
            )}
          </FormControl>

          {assignPosition.isError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {t("employee.assignPositionError")}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          {hasPosition && (
            <Button
              color="error"
              onClick={() => setConfirmRemoveOpen(true)}
              sx={{ me: "auto" }}
            >
              {t("employee.removePosition")}
            </Button>
          )}
          <Button onClick={handleClose} sx={{ color: "text.secondary" }}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="contained"
            onClick={handleAssign}
            disabled={assignPosition.isPending || !selectedPositionId}
          >
            {assignPosition.isPending ? (
              <CircularProgress size={20} color="inherit" />
            ) : hasPosition ? (
              t("employee.changePosition")
            ) : (
              t("employee.assignPosition")
            )}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={confirmRemoveOpen}
        onClose={() => setConfirmRemoveOpen(false)}
        maxWidth="sm"
        fullWidth
        aria-labelledby={removeTitleId}
        aria-describedby={removeDescriptionId}
      >
        <DialogTitle id={removeTitleId} sx={{ fontWeight: 600 }}>
          {t("employee.removePosition")}
        </DialogTitle>
        <DialogContent>
          <Typography
            id={removeDescriptionId}
            variant="body2"
            sx={{ color: "text.secondary" }}
          >
            {t("employee.confirmRemovePosition")}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, mt: 1 }}>
            {employeeName}
          </Typography>
          {currentPositionName && (
            <Typography
              variant="body2"
              sx={{ color: "text.secondary", mt: 0.5 }}
            >
              {t("employee.currentPosition")}: {currentPositionName}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setConfirmRemoveOpen(false)}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleRemoveConfirm}
            disabled={removePosition.isPending}
          >
            {removePosition.isPending ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("employee.removePosition")
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
