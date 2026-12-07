import { useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDateTime, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ConfirmDialog,
  EmptyState,
  PageError,
} from "../../../components";
import { useCreateTicketComment } from "../hooks/useCreateTicketComment";
import { useDeleteTicketComment } from "../hooks/useDeleteTicketComment";
import { useTicketComments } from "../hooks/useTicketComments";
import { useUpdateTicketComment } from "../hooks/useUpdateTicketComment";
import { useCurrentUserEmployeeId } from "../../leave/hooks/useCurrentUserEmployeeId";
import { createTicketCommentSchema } from "../schemas/ticketCommentSchema";
import {
  TicketStatus,
  type TicketCommentDto,
} from "../types/ticket.types";

interface TicketCommentsSectionProps {
  ticketId: number;
  ticketStatus: TicketStatus;
}

function formatCommentDate(iso: string) {
  return formatDateTime(iso);
}

export function TicketCommentsSection({
  ticketId,
  ticketStatus,
}: TicketCommentsSectionProps) {
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();
  const { showError, showSuccess } = useSnackbar();

  const { data, isLoading, isError, error } =
    useTicketComments(ticketId);
  const currentEmployeeId = useCurrentUserEmployeeId();
  const createComment = useCreateTicketComment();
  const updateComment = useUpdateTicketComment();
  const deleteComment = useDeleteTicketComment();

  const [newComment, setNewComment] = useState("");
  const [createError, setCreateError] = useState<string | null>(
    null,
  );
  const [commentToEdit, setCommentToEdit] =
    useState<TicketCommentDto | null>(null);
  const [editText, setEditText] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [commentToDelete, setCommentToDelete] =
    useState<TicketCommentDto | null>(null);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.ticket.commentView,
  );
  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.ticket.commentCreate,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.ticket.commentUpdate,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.ticket.commentDelete,
  );

  const isClosed = ticketStatus === TicketStatus.Closed;
  const isCancelled = ticketStatus === TicketStatus.Cancelled;
  const canAddComment = canCreate && !isClosed && !isCancelled;
  const canMutateComments = !isClosed && !isCancelled;

  function canMutateComment(comment: TicketCommentDto) {
    return (
      canMutateComments &&
      currentEmployeeId.data != null &&
      comment.employeeId === currentEmployeeId.data
    );
  }

  const comments = useMemo(
    () => [...(data?.data ?? [])].reverse(),
    [data],
  );

  const schema = useMemo(
    () => createTicketCommentSchema(t),
    [t],
  );

  if (!canView) {
    return null;
  }

  function handleCreateSubmit() {
    setCreateError(null);

    const parsed = schema.safeParse({ comment: newComment });
    if (!parsed.success) {
      setCreateError(
        parsed.error.issues[0]?.message ?? t("common.required"),
      );
      return;
    }

    createComment.mutate(
      {
        ticketId,
        comment: parsed.data.comment.trim(),
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            setNewComment("");
            showSuccess(t("ticket.comments.createSuccess"));
          } else {
            showError(
              result.message || t("ticket.comments.createError"),
            );
          }
        },
        onError: () => {
          showError(t("ticket.comments.createError"));
        },
      },
    );
  }

  function handleEditClick(comment: TicketCommentDto) {
    setCommentToEdit(comment);
    setEditText(comment.comment);
    setEditError(null);
  }

  function handleEditCancel() {
    setCommentToEdit(null);
    setEditText("");
    setEditError(null);
  }

  function handleEditSubmit() {
    if (!commentToEdit) return;

    setEditError(null);

    const parsed = schema.safeParse({ comment: editText });
    if (!parsed.success) {
      setEditError(
        parsed.error.issues[0]?.message ?? t("common.required"),
      );
      return;
    }

    updateComment.mutate(
      {
        id: commentToEdit.id,
        ticketId,
        dto: { comment: parsed.data.comment.trim() },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            handleEditCancel();
            showSuccess(t("ticket.comments.updateSuccess"));
          } else {
            showError(
              result.message || t("ticket.comments.updateError"),
            );
          }
        },
        onError: () => {
          showError(t("ticket.comments.updateError"));
        },
      },
    );
  }

  function handleDeleteConfirm() {
    if (!commentToDelete) return;

    deleteComment.mutate(
      {
        id: commentToDelete.id,
        ticketId,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("ticket.comments.deleteSuccess"));
          } else {
            showError(
              result.message || t("ticket.comments.deleteError"),
            );
          }
          setCommentToDelete(null);
        },
        onError: () => {
          showError(t("ticket.comments.deleteError"));
          setCommentToDelete(null);
        },
      },
    );
  }

  function handleDeleteCancel() {
    setCommentToDelete(null);
  }

  return (
    <Box>
      <Typography
        variant="h6"
        sx={{
          fontWeight: 600,
          fontSize: "0.9375rem",
          mb: 2,
        }}
      >
        {t("ticket.comments.title")}
        {typeof data?.data !== "undefined" && (
          <Typography
            component="span"
            variant="body2"
            sx={{
              ms: 1,
              color: "text.secondary",
              fontWeight: 400,
            }}
          >
            ({comments.length})
          </Typography>
        )}
      </Typography>

      {isLoading && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {[0, 1].map((row) => (
            <Box
              key={row}
              sx={{
                border: 1,
                borderColor: "divider",
                borderRadius: 2,
                p: 2,
              }}
            >
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                …
              </Typography>
            </Box>
          ))}
        </Box>
      )}

      {isError && (
        <PageError
          message={error?.message ?? t("ticket.comments.loadError")}
        />
      )}

      {!isLoading && !isError && comments.length === 0 && (
        <EmptyState
          title={t("ticket.comments.noComments")}
          description={t("ticket.comments.noCommentsDescription")}
        />
      )}

      {!isLoading &&
        !isError &&
        comments.length > 0 &&
        comments.map((comment) => (
          <Box
            key={comment.id}
            sx={{
              border: 1,
              borderColor: "divider",
              borderRadius: 2,
              p: 2,
              mb: 1.5,
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 1,
                mb: 1,
              }}
            >
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 600 }}
                >
                  {comment.employeeName}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary", display: "block" }}
                >
                  {formatCommentDate(comment.createdOn)}
                  {comment.modifiedOn &&
                    ` · ${t("ticket.comments.edited")}`}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", gap: 0.5 }}>
                {canUpdate && canMutateComment(comment) && (
                  <Tooltip title={t("ticket.comments.edit")}>
                    <IconButton
                      size="small"
                      onClick={() => handleEditClick(comment)}
                      aria-label={t("ticket.comments.edit")}
                    >
                      <Typography
                        component="span"
                        sx={{ fontSize: "0.875rem", lineHeight: 1 }}
                      >
                        →
                      </Typography>
                    </IconButton>
                  </Tooltip>
                )}
                {canDelete && canMutateComment(comment) && (
                  <Tooltip title={t("ticket.comments.delete")}>
                    <IconButton
                      size="small"
                      onClick={() => setCommentToDelete(comment)}
                      aria-label={t("ticket.comments.delete")}
                      sx={{ color: "error.main" }}
                    >
                      <Typography
                        component="span"
                        sx={{ fontSize: "0.875rem", lineHeight: 1 }}
                      >
                        🗑
                      </Typography>
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </Box>

            <Typography
              variant="body2"
              sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
            >
              {comment.comment}
            </Typography>
          </Box>
        ))}

      {canAddComment && (
        <Box sx={{ mt: 2 }}>
          <TextField
            fullWidth
            multiline
            minRows={3}
            maxRows={8}
            value={newComment}
            onChange={(event) => {
              setNewComment(event.target.value);
              setCreateError(null);
            }}
            placeholder={t("ticket.comments.placeholder")}
            label={t("ticket.comments.addLabel")}
            error={Boolean(createError)}
            helperText={
              createError ??
              `${newComment.length}/5000`
            }
            sx={{ mb: 1.5 }}
          />
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 1,
            }}
          >
            <Button
              variant="contained"
              disabled={createComment.isPending}
              onClick={handleCreateSubmit}
            >
              {createComment.isPending
                ? t("common.loading")
                : t("ticket.comments.submit")}
            </Button>
          </Box>
        </Box>
      )}

      {!canAddComment && (isClosed || isCancelled) && (
        <Alert severity="info" sx={{ mt: 2 }}>
          {t("ticket.comments.closedNotice")}
        </Alert>
      )}

      <Dialog
        open={Boolean(commentToEdit)}
        onClose={handleEditCancel}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{t("ticket.comments.editTitle")}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            minRows={4}
            maxRows={8}
            margin="dense"
            value={editText}
            onChange={(event) => {
              setEditText(event.target.value);
              setEditError(null);
            }}
            error={Boolean(editError)}
            helperText={
              editError ?? `${editText.length}/5000`
            }
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={handleEditCancel}
            disabled={updateComment.isPending}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            variant="contained"
            disabled={updateComment.isPending}
            onClick={handleEditSubmit}
          >
            {updateComment.isPending
              ? t("common.loading")
              : t("common.save")}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(commentToDelete)}
        title={t("ticket.comments.deleteTitle")}
        message={t("ticket.comments.confirmDelete")}
        loading={deleteComment.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </Box>
  );
}
