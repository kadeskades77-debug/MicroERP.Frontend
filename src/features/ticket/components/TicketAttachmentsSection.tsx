import { useRef, useState } from "react";

import {
  Alert,
  Avatar,
  Box,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDate, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  TableRegion,
} from "../../../components";
import {
  sanitizeFilename,
  triggerDownload,
} from "../../../utils/downloadUtils";
import { useDeleteTicketAttachment } from "../hooks/useDeleteTicketAttachment";
import { useDownloadTicketAttachment } from "../hooks/useDownloadTicketAttachment";
import { useTicketAttachments } from "../hooks/useTicketAttachments";
import { useUploadTicketAttachment } from "../hooks/useUploadTicketAttachment";
import {
  TicketStatus,
  type TicketAttachmentDto,
} from "../types/ticket.types";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ACCEPT_ATTR =
  ".pdf,.jpg,.jpeg,.png,.doc,.docx,.xlsx,.xls,.txt";

const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
  ".doc",
  ".docx",
  ".xlsx",
  ".xls",
  ".txt",
]);

interface TicketAttachmentsSectionProps {
  ticketId: number;
  ticketStatus: TicketStatus;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function getFileIcon(ext: string): string {
  const lc = ext.toLowerCase();
  if (lc === "pdf") return "📄";
  if (["doc", "docx"].includes(lc)) return "📝";
  if (["xls", "xlsx"].includes(lc)) return "📊";
  if (["jpg", "jpeg", "png"].includes(lc)) return "🖼";
  return "📎";
}

function getFileExtension(name: string): string {
  const idx = name.lastIndexOf(".");
  return idx >= 0 ? name.slice(idx + 1) : "";
}

export function TicketAttachmentsSection({
  ticketId,
  ticketStatus,
}: TicketAttachmentsSectionProps) {
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();
  const { showError, showSuccess } = useSnackbar();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading, isError, error } =
    useTicketAttachments(ticketId);
  const uploadAttachment = useUploadTicketAttachment();
  const downloadAttachment = useDownloadTicketAttachment();
  const deleteAttachment = useDeleteTicketAttachment();

  const [attachmentToDelete, setAttachmentToDelete] =
    useState<TicketAttachmentDto | null>(null);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.ticket.attachmentView,
  );
  const canUpload = hasPermission(
    currentUser?.permissions,
    permissions.ticket.attachmentUpload,
  );
  const canDownload = hasPermission(
    currentUser?.permissions,
    permissions.ticket.attachmentDownload,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.ticket.attachmentDelete,
  );

  const isClosed = ticketStatus === TicketStatus.Closed;
  const isCancelled = ticketStatus === TicketStatus.Cancelled;
  const canAdd = canUpload && !isClosed && !isCancelled;
  const canRemove = canDelete && !isClosed && !isCancelled;

  const attachments = data?.data ?? [];

  if (!canView) {
    return null;
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (!file) return;

    if (file.size === 0) {
      showError(t("ticket.attachments.fileEmpty"));
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      showError(t("ticket.attachments.fileTooLarge"));
      return;
    }

    const ext = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      showError(t("ticket.attachments.fileTypeNotAllowed"));
      return;
    }

    uploadAttachment.mutate(
      { ticketId, file },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(
              result.message ||
                t("ticket.attachments.uploadSuccess"),
            );
          } else {
            showError(
              result.message || t("ticket.attachments.uploadError"),
            );
          }
        },
        onError: () => {
          showError(t("ticket.attachments.uploadError"));
        },
      },
    );
  }

  function handleDownload(attachment: TicketAttachmentDto) {
    downloadAttachment.mutate(attachment.id, {
      onSuccess: (blob) => {
        triggerDownload(
          blob,
          sanitizeFilename(attachment.fileName) ||
            `attachment-${attachment.id}`,
        );
      },
      onError: () => {
        showError(t("ticket.attachments.downloadError"));
      },
    });
  }

  function handleDeleteConfirm() {
    if (!attachmentToDelete) return;

    deleteAttachment.mutate(
      {
        id: attachmentToDelete.id,
        ticketId,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("ticket.attachments.deleteSuccess"));
          } else {
            showError(
              result.message || t("ticket.attachments.deleteError"),
            );
          }
          setAttachmentToDelete(null);
        },
        onError: () => {
          showError(t("ticket.attachments.deleteError"));
          setAttachmentToDelete(null);
        },
      },
    );
  }

  const uploadAction = canAdd ? (
    <>
      <input
        ref={fileInputRef}
        type="file"
        hidden
        accept={ACCEPT_ATTR}
        onChange={handleFileChange}
        aria-label={t("ticket.attachments.upload")}
      />
      <Button
        variant="contained"
        size="small"
        onClick={() => fileInputRef.current?.click()}
        disabled={uploadAttachment.isPending}
        startIcon={
          <Box component="span" sx={{ fontSize: "1.1em" }}>
            +
          </Box>
        }
        aria-label={t("ticket.attachments.upload")}
      >
        {uploadAttachment.isPending
          ? t("common.loading")
          : t("ticket.attachments.upload")}
      </Button>
    </>
  ) : undefined;

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          mb: 2,
          flexWrap: "wrap",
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
            {t("ticket.attachments.title")}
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
                ({attachments.length})
              </Typography>
            )}
          </Typography>
        </Box>
        {uploadAction}
      </Box>

      {!canAdd && (isClosed || isCancelled) && canUpload && (
        <Alert severity="info" sx={{ mb: 2 }}>
          {t("ticket.attachments.closedNotice")}
        </Alert>
      )}

      {isLoading && <LoadingSkeleton rows={3} columns={4} />}

      {isError && (
        <PageError
          message={error?.message ?? t("ticket.attachments.loadError")}
        />
      )}

      {!isLoading && !isError && attachments.length === 0 && (
        <EmptyState
          title={t("ticket.attachments.noAttachments")}
          description={t("ticket.attachments.noAttachmentsDescription")}
          action={canAdd ? uploadAction : undefined}
        />
      )}

      {!isLoading && !isError && attachments.length > 0 && (
        <TableRegion label={t("ticket.attachments.title")}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>
                  {t("ticket.attachments.fileName")}
                </TableCell>
                <TableCell>
                  {t("ticket.attachments.fileSize")}
                </TableCell>
                <TableCell>
                  {t("ticket.attachments.contentType")}
                </TableCell>
                <TableCell align="right">
                  {t("ticket.attachments.uploadedOn")}
                </TableCell>
                <TableCell align="right">
                  {t("common.actions")}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {attachments.map((attachment) => {
                const ext = getFileExtension(attachment.fileName);

                return (
                  <TableRow key={attachment.id} hover>
                    <TableCell>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                        }}
                      >
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            fontSize: "1rem",
                            bgcolor: "action.hover",
                          }}
                        >
                          {getFileIcon(ext)}
                        </Avatar>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            wordBreak: "break-word",
                          }}
                        >
                          {attachment.fileName}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ color: "text.secondary" }}
                      >
                        {formatFileSize(attachment.fileSize)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          color: "text.secondary",
                          wordBreak: "break-word",
                        }}
                      >
                        {attachment.contentType}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{ color: "text.secondary" }}
                      >
                        {formatDate(
                          attachment.createdOn,
                        )}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "flex-end",
                          gap: 0.5,
                        }}
                      >
                        {canDownload && (
                          <Tooltip
                            title={t("ticket.attachments.download")}
                          >
                            <IconButton
                              size="small"
                              aria-label={t(
                                "ticket.attachments.download",
                              )}
                              onClick={() =>
                                handleDownload(attachment)
                              }
                              disabled={
                                downloadAttachment.isPending &&
                                downloadAttachment.variables ===
                                  attachment.id
                              }
                              sx={{ color: "primary.main" }}
                            >
                              <Typography
                                component="span"
                                sx={{
                                  fontSize: "0.875rem",
                                  lineHeight: 1,
                                }}
                              >
                                ↓
                              </Typography>
                            </IconButton>
                          </Tooltip>
                        )}

                        {canRemove && (
                          <Tooltip
                            title={t("ticket.attachments.delete")}
                          >
                            <IconButton
                              size="small"
                              aria-label={t(
                                "ticket.attachments.delete",
                              )}
                              onClick={() =>
                                setAttachmentToDelete(attachment)
                              }
                              sx={{ color: "error.main" }}
                            >
                              <Typography
                                component="span"
                                sx={{
                                  fontSize: "0.875rem",
                                  lineHeight: 1,
                                }}
                              >
                                🗑
                              </Typography>
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableRegion>
      )}

      <ConfirmDialog
        open={Boolean(attachmentToDelete)}
        title={t("ticket.attachments.deleteTitle")}
        message={t("ticket.attachments.confirmDelete")}
        itemName={attachmentToDelete?.fileName}
        loading={deleteAttachment.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setAttachmentToDelete(null)}
      />
    </Box>
  );
}
