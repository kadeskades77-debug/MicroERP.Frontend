import {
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
import { useRef, useState } from "react";

import { hasPermission, permissions } from "../app/authorization";
import { useTranslation } from "../app/i18n";
import { useSnackbar } from "../app/providers/SnackbarContext";
import { useAuthStore } from "../features/auth/store/authStore";
import { ConfirmDialog, EmptyState, LoadingSkeleton, SectionCard, PageError, TableRegion } from ".";
import { useLeaveAttachments } from "../features/leave/hooks/useLeaveAttachments";
import { useUploadLeaveAttachment } from "../features/leave/hooks/useUploadLeaveAttachment";
import { useDeleteLeaveAttachment } from "../features/leave/hooks/useDeleteLeaveAttachment";
import { useSpecialLeaveAttachments } from "../features/leave/hooks/useSpecialLeaveAttachments";
import { useUploadSpecialLeaveAttachment } from "../features/leave/hooks/useUploadSpecialLeaveAttachment";
import { useDeleteSpecialLeaveAttachment } from "../features/leave/hooks/useDeleteSpecialLeaveAttachment";
import { useDownloadLeaveAttachment } from "../features/leave/hooks/useDownloadLeaveAttachment";
import { useDownloadSpecialLeaveAttachment } from "../features/leave/hooks/useDownloadSpecialLeaveAttachment";
import type { LeaveAttachmentDto } from "../features/leave/api/leaveAttachmentsApi";
import {
  getAttachmentCategoryKey,
  getAttachmentDisplayDate,
  getAttachmentDisplayName,
  getAttachmentFileIcon,
  isAttachmentPreviewable,
} from "../features/leave/utils/leaveAttachmentPresentation";
import {
  getAttachmentErrorMessage,
  getAttachmentQueryErrorMessage,
  sanitizeAttachmentMessage,
  type AttachmentErrorAction,
} from "../features/leave/utils/leaveAttachmentError";

function saveBlobAsFile(blob: Blob, fileName: string) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

function parseFilePayload(raw: unknown): {
  blob: Blob | null;
  success: boolean;
  message?: string;
} {
  if (raw instanceof Blob) {
    return { blob: raw, success: true };
  }

  if (raw && typeof raw === "object" && "success" in raw) {
    const envelope = raw as {
      success?: boolean;
      data?: unknown;
      message?: string;
    };
    return {
      blob: envelope.data instanceof Blob ? envelope.data : null,
      success: envelope.success === true,
      message: envelope.message,
    };
  }

  return { blob: null, success: false };
}

interface LeaveAttachmentsSectionProps {
  leaveId: number;
  type: "regular" | "special";
}

export function LeaveAttachmentsSection({ leaveId, type }: LeaveAttachmentsSectionProps) {
  const { t } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const emptyStateInputRef = useRef<HTMLInputElement>(null);

  const isSpecial = type === "special";
  const isValidLeaveId = Number.isFinite(leaveId) && leaveId > 0;

  // --- Always call ALL hooks unconditionally ---
  const regularAttachments = useLeaveAttachments(leaveId, {
    enabled: !isSpecial && isValidLeaveId,
  });
  const specialAttachments = useSpecialLeaveAttachments(leaveId, {
    enabled: isSpecial && isValidLeaveId,
  });
  const regularUpload = useUploadLeaveAttachment();
  const specialUpload = useUploadSpecialLeaveAttachment();
  const regularDelete = useDeleteLeaveAttachment();
  const specialDelete = useDeleteSpecialLeaveAttachment();
  const regularDownload = useDownloadLeaveAttachment();
  const specialDownload = useDownloadSpecialLeaveAttachment();

  // --- Select based on type ---
  const attachmentsQuery = isSpecial ? specialAttachments : regularAttachments;
  const uploadMutation = isSpecial ? specialUpload : regularUpload;
  const deleteMutation = isSpecial ? specialDelete : regularDelete;
  const downloadMutation = isSpecial ? specialDownload : regularDownload;

  const attachments = attachmentsQuery.data?.data ?? [];
  const isLoading = attachmentsQuery.isLoading;
  const isError = attachmentsQuery.isError;
  const error = attachmentsQuery.error;

  // --- Permissions ---
  const canView = isSpecial
    ? hasPermission(currentUser?.permissions, permissions.employeeLeave.specialLeaveView)
    : hasPermission(currentUser?.permissions, permissions.employeeLeave.view);

  const canCreate = isSpecial
    ? hasPermission(currentUser?.permissions, permissions.employeeLeave.specialLeaveCreate)
    : hasPermission(currentUser?.permissions, permissions.employeeLeave.create);

  const canDelete = isSpecial
    ? hasPermission(currentUser?.permissions, permissions.employeeLeave.specialLeaveCancel)
    : hasPermission(currentUser?.permissions, permissions.employeeLeave.delete);

  const successMessage = isSpecial
    ? t("specialLeave.attachmentUploadSuccess")
    : t("leave.attachmentUploadSuccess");

  // --- Delete dialog state ---
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedAttachment, setSelectedAttachment] = useState<LeaveAttachmentDto | null>(null);

  async function showAttachmentError(
    error: unknown,
    action: AttachmentErrorAction,
  ): Promise<void> {
    showError(await getAttachmentErrorMessage(error, action, t));
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (file.size === 0) {
      showError(t("leaveDocuments.fileEmpty"));
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showError(t("leaveDocuments.errors.tooLarge"));
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/jpg",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (file.type && !allowedTypes.includes(file.type)) {
      showError(t("leaveDocuments.errors.unsupportedType"));
      return;
    }

    uploadMutation
      .mutateAsync({ leaveId, file })
      .then((result) => {
        if (result.success) {
          showSuccess(result.message || successMessage);
        } else {
          showError(
            sanitizeAttachmentMessage(result.message) ??
              t("leaveDocuments.errors.upload"),
          );
        }
      })
      .catch((error: unknown) => {
        void showAttachmentError(error, "upload");
      });
  }

  function handleDeleteOpen(attachment: LeaveAttachmentDto) {
    setSelectedAttachment(attachment);
    setDeleteOpen(true);
  }

  function handleDeleteConfirm() {
    if (!selectedAttachment) return;

    deleteMutation
      .mutateAsync({ leaveId, attachmentId: selectedAttachment.id })
      .then((result) => {
        if (result.success) {
          setDeleteOpen(false);
          setSelectedAttachment(null);
          showSuccess(t("leave.attachmentDeleted"));
        } else {
          showError(
            sanitizeAttachmentMessage(result.message) ??
              t("leaveDocuments.errors.delete"),
          );
        }
      })
      .catch((error: unknown) => {
        void showAttachmentError(error, "delete");
      });
  }

  function handleDownload(attachment: LeaveAttachmentDto) {
    downloadMutation
      .mutateAsync(attachment.id)
      .then((raw) => {
        const { blob, success, message } = parseFilePayload(raw);
        if (success && blob && blob.size > 0) {
          saveBlobAsFile(blob, attachment.fileName);
        } else {
          showError(
            sanitizeAttachmentMessage(message) ??
              t("leaveDocuments.errors.download"),
          );
        }
      })
      .catch((error: unknown) => {
        void showAttachmentError(error, "download");
      });
  }

  function handlePreview(attachment: LeaveAttachmentDto) {
    const previewWindow = window.open("about:blank", "_blank");

    downloadMutation
      .mutateAsync(attachment.id)
      .then((raw) => {
        const { blob, success, message } = parseFilePayload(raw);

        if (!success || !blob || blob.size === 0) {
          previewWindow?.close();
          showError(
            sanitizeAttachmentMessage(message) ??
              t("leaveDocuments.errors.download"),
          );
          return;
        }

        const mimeType = (blob.type || attachment.contentType || "").toLowerCase();
        const canDisplayInline =
          mimeType.startsWith("image/") ||
          mimeType === "application/pdf" ||
          mimeType.startsWith("text/");

        if (!canDisplayInline) {
          previewWindow?.close();
          saveBlobAsFile(blob, attachment.fileName);
          return;
        }

        if (!previewWindow) {
          saveBlobAsFile(blob, attachment.fileName);
          return;
        }

        if (previewWindow.closed) {
          return;
        }

        const url = window.URL.createObjectURL(blob);
        previewWindow.location.href = url;
        window.setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
      })
      .catch((error: unknown) => {
        previewWindow?.close();
        void showAttachmentError(error, "download");
      });
  }

  if (!isValidLeaveId) return null;
  if (!canView) return null;

  return (
    <SectionCard
      title={t("leaveDocuments.title")}
      subtitle={t("leaveDocuments.subtitle")}
      action={
        canCreate ? (
          <>
            <input
              ref={fileInputRef}
              type="file"
              hidden
              onChange={handleFileChange}
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            />
            <Button
              variant="contained"
              size="small"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadMutation.isPending}
              startIcon={<Box component="span" sx={{ fontSize: "1.1em" }}>+</Box>}
            >
              {t("leaveDocuments.uploadDocument")}
            </Button>
          </>
        ) : undefined
      }
    >
      {isLoading && <LoadingSkeleton rows={3} columns={7} />}

      {isError && (
        <Box sx={{ py: 2 }}>
          <PageError
            message={getAttachmentQueryErrorMessage(error, t)}
            action={
              <Button
                size="small"
                onClick={() => void attachmentsQuery.refetch()}
              >
                {t("common.retry")}
              </Button>
            }
          />
        </Box>
      )}

      {!isLoading &&
        !isError &&
        attachmentsQuery.isSuccess &&
        attachments.length === 0 && (
          <EmptyState
            title={t("leaveDocuments.noDocuments")}
            description={t("leaveDocuments.noDocumentsDescription")}
            action={
              canCreate ? (
                <>
                  <input
                    ref={emptyStateInputRef}
                    type="file"
                    hidden
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  />
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => emptyStateInputRef.current?.click()}
                  >
                    {t("leaveDocuments.addDocument")}
                  </Button>
                </>
              ) : undefined
            }
          />
        )}

      {!isLoading && !isError && attachments.length > 0 && (
        <TableRegion label={t("leaveDocuments.title")}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t("leaveDocuments.fileName")}</TableCell>
                <TableCell>{t("leaveDocuments.category")}</TableCell>
                <TableCell sx={{ textAlign: "end" }}>
                  {t("leaveDocuments.date")}
                </TableCell>
                <TableCell sx={{ textAlign: "end" }}>
                  {t("leave.actions")}
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {attachments.map((attachment) => {
                const isPdfOrImg = isAttachmentPreviewable(
                  attachment.fileName,
                );
                const displayName = getAttachmentDisplayName(
                  attachment,
                  t("leaveDocuments.unknownFileName"),
                );
                const displayDate = getAttachmentDisplayDate(
                  attachment,
                );

                return (
                  <TableRow key={attachment.id} hover>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            fontSize: "1rem",
                            bgcolor: "action.hover",
                          }}
                        >
                          {getAttachmentFileIcon(attachment.fileName)}
                        </Avatar>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {displayName}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {t(getAttachmentCategoryKey(attachment.fileName))}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ textAlign: "end" }}>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {displayDate ?? "—"}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ textAlign: "end" }}>
                      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                        {isPdfOrImg && (
                          <Tooltip title={t("leaveDocuments.preview")}>
                            <IconButton
                              size="small"
                              aria-label={t("leaveDocuments.preview")}
                              onClick={() => handlePreview(attachment)}
                              disabled={
                                downloadMutation.isPending &&
                                downloadMutation.variables === attachment.id
                              }
                              sx={{ color: "primary.main" }}
                            >
                              👁
                            </IconButton>
                          </Tooltip>
                        )}

                        <Tooltip title={t("leaveDocuments.download")}>
                          <IconButton
                            size="small"
                            aria-label={t("leaveDocuments.download")}
                            onClick={() => handleDownload(attachment)}
                            disabled={
                              downloadMutation.isPending &&
                              downloadMutation.variables === attachment.id
                            }
                            sx={{ color: "primary.main" }}
                          >
                            ↓
                          </IconButton>
                        </Tooltip>

                        {canDelete && (
                          <Tooltip title={t("leaveDocuments.deleteAttachment")}>
                            <IconButton
                              size="small"
                              aria-label={t("leaveDocuments.deleteAttachment")}
                              onClick={() => handleDeleteOpen(attachment)}
                              sx={{ color: "error.main" }}
                            >
                              ×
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
        open={deleteOpen}
        loading={deleteMutation.isPending}
        title={t("leaveDocuments.deleteAttachment")}
        message={t("leaveDocuments.deleteAttachmentConfirm")}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          if (deleteMutation.isPending) return;
          setDeleteOpen(false);
          setSelectedAttachment(null);
        }}
      />
    </SectionCard>
  );
}
