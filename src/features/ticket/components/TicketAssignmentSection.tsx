import { useId, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDate, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";
import { EmptyState, PageError } from "../../../components";
import { useAssignTicket } from "../hooks/useAssignTicket";
import { useTicketAssignments } from "../hooks/useTicketAssignments";
import { useUnassignTicket } from "../hooks/useUnassignTicket";
import { RouteTicketDialog } from "./RouteTicketDialog";
import { TicketStatus, type TicketDto } from "../types/ticket.types";

interface TicketAssignmentSectionProps {
  ticket: TicketDto;
}

export function TicketAssignmentSection({
  ticket,
}: TicketAssignmentSectionProps) {
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();
  const { showError, showSuccess } = useSnackbar();

  const {
    data: assignmentData,
    isLoading: assignmentsLoading,
    isError: assignmentsError,
  } = useTicketAssignments(ticket.id);
  const assignTicket = useAssignTicket();
  const unassignTicket = useUnassignTicket();

  const [routeOpen, setRouteOpen] = useState(false);
  const [confirmUnassign, setConfirmUnassign] = useState(false);
  const unassignTitleId = useId();
  const unassignDescriptionId = useId();
  const [unassignNotes, setUnassignNotes] = useState("");

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.ticket.assignmentView,
  );
  const canAssign =
    hasPermission(
      currentUser?.permissions,
      permissions.ticket.assignmentAssign,
    ) &&
    hasPermission(
      currentUser?.permissions,
      permissions.ticket.assign,
    );
  const canUnassign =
    hasPermission(
      currentUser?.permissions,
      permissions.ticket.assignmentUnassign,
    ) &&
    hasPermission(
      currentUser?.permissions,
      permissions.ticket.unassign,
    );

  const status = ticket.status;
  const isClosed = status === TicketStatus.Closed;
  const isCancelled = status === TicketStatus.Cancelled;
  const isAssigned = status === TicketStatus.Assigned;
  const hasRoutedTarget =
    ticket.assignedToEmployeeId != null ||
    ticket.assignedDepartmentId != null;

  const allowAssign = canAssign && !isClosed && !isCancelled;
  const allowUnassign = canUnassign && isAssigned && hasRoutedTarget;

  const currentAssignment = useMemo(() => {
    const items = assignmentData?.data ?? [];
    return (
      items.find((item) => item.isCurrent) ?? items[0] ?? null
    );
  }, [assignmentData]);

  if (!canView) {
    return null;
  }

  if (assignmentsLoading) {
    return (
      <Box>
        <Typography
          variant="h6"
          sx={{ fontWeight: 600, fontSize: "0.9375rem" }}
        >
          {t("ticket.assignments.title")}
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
          {t("common.loading")}
        </Typography>
      </Box>
    );
  }

  if (assignmentsError) {
    return <PageError message={t("ticket.assignments.loadError")} />;
  }

  function handleUnassignConfirm() {
    unassignTicket.mutate(
      {
        ticketId: ticket.id,
        notes: unassignNotes.trim() || null,
      },
      {
        onSuccess: (result) => {
          setConfirmUnassign(false);
          setUnassignNotes("");
          if (result.success) {
            showSuccess(t("ticket.assignments.unassignSuccess"));
          } else {
            showError(
              result.message ||
                t("ticket.assignments.unassignError"),
            );
          }
        },
        onError: () => {
          setConfirmUnassign(false);
          setUnassignNotes("");
          showError(t("ticket.assignments.unassignError"));
        },
      },
    );
  }

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 2,
          mb: 2,
        }}
      >
        <Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              fontSize: "0.9375rem",
            }}
          >
            {t("ticket.assignments.title")}
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: "text.secondary", mt: 0.5 }}
          >
            {t("ticket.assignments.currentLabel")}:{" "}
            {ticket.assignedToEmployeeName ?? "—"}
            {ticket.assignedDepartmentName
              ? ` · ${ticket.assignedDepartmentName}`
              : ""}
          </Typography>
          {currentAssignment && (
            <Typography
              variant="caption"
              sx={{ color: "text.secondary", display: "block", mt: 0.5 }}
            >
              {t("ticket.assignments.assignedOn")}:{" "}
              {formatDate(currentAssignment.createdOn)}
              {currentAssignment.unassignedOn
                ? ` · ${t("ticket.assignments.unassignedOn")}: ${formatDate(
                    currentAssignment.unassignedOn,
                  )}`
                : ""}
            </Typography>
          )}
        </Box>

        <Box sx={{ display: "flex", gap: 1, flexShrink: 0 }}>
          {allowAssign && (
            <Button
              variant="outlined"
              onClick={() => setRouteOpen(true)}
              disabled={assignTicket.isPending}
            >
              {hasRoutedTarget
                ? t("ticket.assignments.reassign")
                : t("ticket.assignments.assign")}
            </Button>
          )}
          {allowUnassign && (
            <Button
              variant="outlined"
              color="error"
              onClick={() => setConfirmUnassign(true)}
              disabled={unassignTicket.isPending}
            >
              {t("ticket.assignments.unassign")}
            </Button>
          )}
        </Box>
      </Box>

      {!hasRoutedTarget && (
        <Alert severity="info" sx={{ mb: 1 }}>
          {t("ticket.assignments.noAssignment")}
        </Alert>
      )}

      {(isClosed || isCancelled) && (
        <Alert severity="info" sx={{ mb: 1 }}>
          {t("ticket.assignments.closedNotice")}
        </Alert>
      )}

      {!hasRoutedTarget &&
        !allowAssign &&
        !isClosed &&
        !isCancelled && (
          <EmptyState
            title={t("ticket.assignments.noAssignment")}
            description={t("ticket.assignments.noAssignmentDescription")}
          />
        )}

      <RouteTicketDialog
        ticket={ticket}
        open={routeOpen}
        onClose={() => setRouteOpen(false)}
      />

      <Dialog
        open={confirmUnassign}
        onClose={() => setConfirmUnassign(false)}
        maxWidth="sm"
        fullWidth
        aria-labelledby={unassignTitleId}
        aria-describedby={unassignDescriptionId}
      >
        <DialogTitle id={unassignTitleId}>
          {t("ticket.assignments.unassignTitle")}
        </DialogTitle>
        <DialogContent>
          <Typography id={unassignDescriptionId} variant="body2" sx={{ mb: 1 }}>
            {t("ticket.assignments.confirmUnassign")}
          </Typography>
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 600, mb: 2 }}
          >
            {ticket.assignedToEmployeeName ?? "—"}
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={3}
            maxRows={6}
            label={t("ticket.assignments.notesLabel")}
            placeholder={t("ticket.assignments.notesPlaceholder")}
            value={unassignNotes}
            onChange={(event) => setUnassignNotes(event.target.value)}
            helperText={`${unassignNotes.length}/2000`}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setConfirmUnassign(false)}
            disabled={unassignTicket.isPending}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={unassignTicket.isPending}
            onClick={handleUnassignConfirm}
          >
            {unassignTicket.isPending
              ? t("common.loading")
              : t("ticket.assignments.unassignSubmit")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
