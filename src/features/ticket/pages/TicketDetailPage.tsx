import {
  Box,
  Button,
  Grid,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDate, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ConfirmDialog,
  DetailRow,
  PageError,
  PageHeader,
  PageLoading,
  PageShell,
  SectionCard,
  StatusBadge,
} from "../../../components";
import type { ApiResult } from "../../../services/api/types";
import { useTicket } from "../hooks/useTicket";
import { useTicketWorkflow } from "../hooks/useTicketWorkflow";
import { ChangeTicketPriorityDialog } from "../components/ChangeTicketPriorityDialog";
import { TicketCommentsSection } from "../components/TicketCommentsSection";
import { TicketAttachmentsSection } from "../components/TicketAttachmentsSection";
import { TicketAssignmentSection } from "../components/TicketAssignmentSection";
import { TicketHistorySection } from "../components/TicketHistorySection";
import {
  getPriorityLabel,
  getPriorityVariant,
  getStatusLabel,
  getStatusVariant,
  TicketStatus,
} from "../types/ticket.types";
import type { TicketDto } from "../types/ticket.types";

type WorkflowConfirmAction =
  | "resolve"
  | "close"
  | "reopen"
  | "cancel";

export function TicketDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const ticketId = Number(id);
  const { currentUser } = useAuthStore();
  const { showSuccess, showError } = useSnackbar();

  const { data, isLoading, isError, error } = useTicket(ticketId);
  const workflow = useTicketWorkflow();
  const [confirmAction, setConfirmAction] =
    useState<WorkflowConfirmAction | null>(null);
  const [priorityDialogOpen, setPriorityDialogOpen] = useState(false);

  const ticket = data?.data;

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.ticket.update,
  );
  const canChangeStatus = hasPermission(
    currentUser?.permissions,
    permissions.ticket.changeStatus,
  );
  const canChangePriority = hasPermission(
    currentUser?.permissions,
    permissions.ticket.changePriority,
  );
  const canResolve = hasPermission(
    currentUser?.permissions,
    permissions.ticket.resolve,
  );
  const canClose = hasPermission(
    currentUser?.permissions,
    permissions.ticket.close,
  );
  const canReopen = hasPermission(
    currentUser?.permissions,
    permissions.ticket.reopen,
  );
  const canViewHistory = hasPermission(
    currentUser?.permissions,
    permissions.ticket.historyView,
  );
  const canViewAssignments = hasPermission(
    currentUser?.permissions,
    permissions.ticket.assignmentView,
  );
  const canViewComments = hasPermission(
    currentUser?.permissions,
    permissions.ticket.commentView,
  );
  const canViewAttachments = hasPermission(
    currentUser?.permissions,
    permissions.ticket.attachmentView,
  );

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !ticket) {
    return (
      <PageError message={error?.message ?? t("ticket.loadError")} />
    );
  }

  const status = ticket.status;
  const showStart =
    canChangeStatus &&
    (status === TicketStatus.Assigned || status === TicketStatus.Pending);
  const showSetPending =
    canChangeStatus && status === TicketStatus.InProgress;
  const showResolve =
    canResolve && status === TicketStatus.InProgress;
  const showClose =
    canClose && status === TicketStatus.Resolved;
  const showReopen =
    canReopen &&
    (status === TicketStatus.Resolved || status === TicketStatus.Closed) &&
    ticket.assignedToEmployeeId != null;
  const showCancel =
    canChangeStatus &&
    (status === TicketStatus.Open ||
      status === TicketStatus.Assigned ||
      status === TicketStatus.InProgress ||
      status === TicketStatus.Pending);
  const showChangePriority =
    canChangePriority &&
    status !== TicketStatus.Closed &&
    status !== TicketStatus.Cancelled;
  const hasWorkflowActions =
    showStart ||
    showSetPending ||
    showResolve ||
    showClose ||
    showReopen ||
    showCancel;

  const workflowPending =
    workflow.changeStatus.isPending ||
    workflow.start.isPending ||
    workflow.resolve.isPending ||
    workflow.close.isPending ||
    workflow.reopen.isPending;

  function notifySuccess(result: ApiResult<TicketDto>, key: string) {
    if (result.success) {
      showSuccess(t(key));
    } else {
      showError(result.message || t("ticket.workflow.actionError"));
    }
  }

  function handleStart() {
    workflow.start.mutate(
      { ticketId },
      {
        onSuccess: (result) =>
          notifySuccess(result, "ticket.workflow.startSuccess"),
        onError: () =>
          showError(t("ticket.workflow.actionError")),
      },
    );
  }

  function handleSetPending() {
    workflow.changeStatus.mutate(
      { ticketId, status: TicketStatus.Pending },
      {
        onSuccess: (result) =>
          notifySuccess(result, "ticket.workflow.setPendingSuccess"),
        onError: () =>
          showError(t("ticket.workflow.actionError")),
      },
    );
  }

  function handleConfirm() {
    if (!confirmAction) return;

    const action = confirmAction;
    const callbacks = {
      onSuccess: (result: ApiResult<TicketDto>) => {
        setConfirmAction(null);
        const keyByAction: Record<
          WorkflowConfirmAction,
          string
        > = {
          resolve: "ticket.workflow.resolveSuccess",
          close: "ticket.workflow.closeSuccess",
          reopen: "ticket.workflow.reopenSuccess",
          cancel: "ticket.workflow.cancelSuccess",
        };
        notifySuccess(result, keyByAction[action]);
      },
      onError: () => {
        setConfirmAction(null);
        showError(t("ticket.workflow.actionError"));
      },
    };

    if (action === "resolve") {
      workflow.resolve.mutate({ ticketId }, callbacks);
    } else if (action === "close") {
      workflow.close.mutate({ ticketId }, callbacks);
    } else if (action === "reopen") {
      workflow.reopen.mutate({ ticketId }, callbacks);
    } else {
      workflow.changeStatus.mutate(
        { ticketId, status: TicketStatus.Cancelled },
        callbacks,
      );
    }
  }

  function confirmDialogProps(
    action: WorkflowConfirmAction,
  ): {
    title: string;
    message: string;
    confirmLabel: string;
    confirmColor: "error" | "warning" | "primary" | "success";
  } {
    switch (action) {
      case "resolve":
        return {
          title: t("ticket.workflow.confirmTitleResolve"),
          message: t("ticket.workflow.confirmResolve"),
          confirmLabel: t("ticket.workflow.resolve"),
          confirmColor: "success",
        };
      case "close":
        return {
          title: t("ticket.workflow.confirmTitleClose"),
          message: t("ticket.workflow.confirmClose"),
          confirmLabel: t("ticket.workflow.close"),
          confirmColor: "primary",
        };
      case "reopen":
        return {
          title: t("ticket.workflow.confirmTitleReopen"),
          message: t("ticket.workflow.confirmReopen"),
          confirmLabel: t("ticket.workflow.reopen"),
          confirmColor: "warning",
        };
      case "cancel":
        return {
          title: t("ticket.workflow.confirmTitleCancel"),
          message: t("ticket.workflow.confirmCancel"),
          confirmLabel: t("ticket.workflow.cancel"),
          confirmColor: "error",
        };
    }
  }

  return (
    <PageShell width="detail">
      <PageHeader
        title={`${t("ticket.ticketNumber")}${ticket.ticketNumber}`}
        subtitle={ticket.title}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("ticket.title"), to: "/tickets" },
          { label: ticket.ticketNumber },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => navigate("/tickets")}
              sx={{ color: "text.secondary" }}
            >
              {t("ticket.back")}
            </Button>
            {canUpdate && (
              <Button
                variant="contained"
                onClick={() => navigate(`/tickets/${ticket.id}/edit`)}
              >
                {t("ticket.edit")}
              </Button>
            )}
          </>
        }
      />

      <SectionCard sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            mb: 3,
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                mb: 0.5,
                flexWrap: "wrap",
              }}
            >
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, overflowWrap: "anywhere" }}
              >
                {ticket.title}
              </Typography>
              <StatusBadge
                label={getStatusLabel(ticket.status, t)}
                variant={getStatusVariant(ticket.status)}
              />
              <StatusBadge
                label={getPriorityLabel(ticket.priority, t)}
                variant={getPriorityVariant(ticket.priority)}
              />
              {showChangePriority && (
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setPriorityDialogOpen(true)}
                >
                  {t("ticket.changePriority")}
                </Button>
              )}
            </Box>
            <Typography
              variant="body2"
              sx={{ color: "text.secondary" }}
            >
              {ticket.description}
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("ticket.category")}
              value={ticket.categoryName}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("ticket.assignedEmployee")}
              value={ticket.assignedToEmployeeName ?? "—"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("ticket.assignedDepartment")}
              value={ticket.assignedDepartmentName ?? "—"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("ticket.dueDate")}
              value={
                ticket.dueOn
                  ? formatDate(ticket.dueOn)
                  : "—"
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("ticket.createdOn")}
              value={formatDate(ticket.createdOn)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("ticket.createdBy")}
              value={ticket.createdByName ?? "—"}
            />
          </Grid>
          {ticket.resolvedOn && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <DetailRow
                label={t("ticket.resolvedOn")}
                value={formatDate(ticket.resolvedOn)}
              />
            </Grid>
          )}
          {ticket.closedOn && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <DetailRow
                label={t("ticket.closedOn")}
                value={formatDate(ticket.closedOn)}
              />
            </Grid>
          )}
        </Grid>
      </SectionCard>

      {hasWorkflowActions && (
        <SectionCard
          title={t("ticket.workflow.title")}
          sx={{ mb: 3 }}
        >
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 1.5,
            }}
          >
            {showStart && (
              <Button
                variant="outlined"
                onClick={handleStart}
                disabled={workflowPending}
              >
                {t("ticket.workflow.start")}
              </Button>
            )}
            {showSetPending && (
              <Button
                variant="outlined"
                onClick={handleSetPending}
                disabled={workflowPending}
              >
                {t("ticket.workflow.setPending")}
              </Button>
            )}
            {showResolve && (
              <Button
                variant="contained"
                color="success"
                onClick={() => setConfirmAction("resolve")}
                disabled={workflowPending}
              >
                {t("ticket.workflow.resolve")}
              </Button>
            )}
            {showClose && (
              <Button
                variant="contained"
                onClick={() => setConfirmAction("close")}
                disabled={workflowPending}
              >
                {t("ticket.workflow.close")}
              </Button>
            )}
            {showReopen && (
              <Button
                variant="outlined"
                color="warning"
                onClick={() => setConfirmAction("reopen")}
                disabled={workflowPending}
              >
                {t("ticket.workflow.reopen")}
              </Button>
            )}
            {showCancel && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => setConfirmAction("cancel")}
                disabled={workflowPending}
              >
                {t("ticket.workflow.cancel")}
              </Button>
            )}
          </Box>
        </SectionCard>
      )}

      {confirmAction &&
        (() => {
          const dialog = confirmDialogProps(confirmAction);
          return (
            <ConfirmDialog
              open
              title={dialog.title}
              message={dialog.message}
              itemName={`${t("ticket.ticketNumber")}${ticket.ticketNumber}`}
              confirmLabel={dialog.confirmLabel}
              confirmColor={dialog.confirmColor}
              loading={workflowPending}
              onConfirm={handleConfirm}
              onCancel={() => setConfirmAction(null)}
            />
          );
        })()}

      {priorityDialogOpen && (
        <ChangeTicketPriorityDialog
          open
          ticketId={ticketId}
          ticketNumber={`${t("ticket.ticketNumber")}${ticket.ticketNumber}`}
          currentPriority={ticket.priority}
          onClose={() => setPriorityDialogOpen(false)}
        />
      )}

      {canViewAssignments && (
        <SectionCard sx={{ mb: 3 }}>
          <TicketAssignmentSection ticket={ticket} />
        </SectionCard>
      )}

      {canViewComments && (
        <SectionCard sx={{ mb: 3 }}>
          <TicketCommentsSection
            ticketId={ticket.id}
            ticketStatus={ticket.status}
          />
        </SectionCard>
      )}

      {canViewAttachments && (
        <SectionCard sx={{ mb: 3 }}>
          <TicketAttachmentsSection
            ticketId={ticket.id}
            ticketStatus={ticket.status}
          />
        </SectionCard>
      )}

      {canViewHistory && (
        <SectionCard title={t("ticket.history.title")} sx={{ mb: 3 }}>
          <TicketHistorySection ticketId={ticket.id} />
        </SectionCard>
      )}
    </PageShell>
  );
}
