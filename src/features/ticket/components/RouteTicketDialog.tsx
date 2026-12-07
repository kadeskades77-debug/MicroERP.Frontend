import { useState } from "react";

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAssignTicket } from "../hooks/useAssignTicket";
import { useDepartmentEmployeeLookup } from "../hooks/useDepartmentEmployeeLookup";
import { useTicketDepartmentLookup } from "../hooks/useTicketDepartmentLookup";
import type { TicketDto } from "../types/ticket.types";

interface RouteTicketDialogProps {
  ticket: TicketDto;
  open: boolean;
  onClose: () => void;
}

// =========================================================
// Route Ticket Dialog (D-11)
// =========================================================
// Triage/routing workflow: select the responsible department
// (required) and optionally a specific active employee within that
// department. The employee selector is optional by design — routing
// to the department alone is a valid outcome.
export function RouteTicketDialog({
  ticket,
  open,
  onClose,
}: RouteTicketDialogProps) {
  const { t } = useTranslation();
  const { showError, showSuccess } = useSnackbar();

  const assignTicket = useAssignTicket();
  const departmentLookup = useTicketDepartmentLookup();

  const [departmentId, setDepartmentId] = useState<string>("");
  const [employeeId, setEmployeeId] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);

  const parsedDepartmentId =
    departmentId === "" ? null : Number(departmentId);

  const employeeLookup =
    useDepartmentEmployeeLookup(parsedDepartmentId);

  function handleClose() {
    if (assignTicket.isPending) {
      return;
    }
    setDepartmentId("");
    setEmployeeId("");
    setNotes("");
    setFieldError(null);
    onClose();
  }

  function handleSubmit() {
    setFieldError(null);

    if (departmentId === "") {
      setFieldError(t("common.required"));
      return;
    }

    if (notes.length > 2000) {
      setFieldError(t("common.stringMax", { max: "2000" }));
      return;
    }

    assignTicket.mutate(
      {
        ticketId: ticket.id,
        departmentId: Number(departmentId),
        employeeId: employeeId === "" ? null : Number(employeeId),
        notes: notes.trim() || null,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("ticket.routing.routeSuccess"));
            handleClose();
          } else {
            showError(
              result.message || t("ticket.routing.routeError"),
            );
          }
        },
        onError: () => {
          showError(t("ticket.routing.routeError"));
        },
      },
    );
  }

  const departments = departmentLookup.data?.data ?? [];
  const employees = employeeLookup.data?.data ?? [];

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>{t("ticket.routing.routeTitle")}</DialogTitle>
      <DialogContent>
        <FormControl
          fullWidth
          margin="dense"
          disabled={departmentLookup.isLoading}
          error={Boolean(fieldError) && departmentId === ""}
        >
          <InputLabel>{t("ticket.routing.responsibleDepartment")}</InputLabel>
          <Select
            value={departmentId}
            label={t("ticket.routing.responsibleDepartment")}
            onChange={(event) => {
              setDepartmentId(event.target.value);
              // Changing the responsible department invalidates any
              // previously selected employee (the backend also
              // revalidates this).
              setEmployeeId("");
              setFieldError(null);
            }}
          >
            <MenuItem value="">
              {t("ticket.selectDepartment")}
            </MenuItem>
            {departments.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.text}
              </MenuItem>
            ))}
          </Select>
          {fieldError && departmentId === "" && (
            <FormHelperText>{fieldError}</FormHelperText>
          )}
        </FormControl>

        <FormControl
          fullWidth
          margin="dense"
          disabled={
            parsedDepartmentId == null || employeeLookup.isLoading
          }
        >
          <InputLabel>{t("ticket.routing.optionalEmployee")}</InputLabel>
          <Select
            value={employeeId}
            label={t("ticket.routing.optionalEmployee")}
            onChange={(event) => {
              setEmployeeId(event.target.value);
              setFieldError(null);
            }}
          >
            <MenuItem value="">
              {t("ticket.routing.noEmployee")}
            </MenuItem>
            {employees.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.text}
              </MenuItem>
            ))}
          </Select>
          <FormHelperText>
            {t("ticket.routing.optionalEmployeeHint")}
          </FormHelperText>
        </FormControl>

        <TextField
          fullWidth
          multiline
          minRows={3}
          maxRows={6}
          margin="dense"
          label={t("ticket.assignments.notesLabel")}
          placeholder={t("ticket.assignments.notesPlaceholder")}
          value={notes}
          onChange={(event) => {
            setNotes(event.target.value);
            setFieldError(null);
          }}
          error={Boolean(fieldError) && notes.length > 2000}
          helperText={
            fieldError && notes.length > 2000
              ? fieldError
              : `${notes.length}/2000`
          }
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={handleClose}
          disabled={assignTicket.isPending}
          sx={{ color: "text.secondary" }}
        >
          {t("common.cancel")}
        </Button>
        <Button
          variant="contained"
          disabled={assignTicket.isPending}
          onClick={handleSubmit}
        >
          {assignTicket.isPending
            ? t("common.loading")
            : t("ticket.routing.routeSubmit")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
