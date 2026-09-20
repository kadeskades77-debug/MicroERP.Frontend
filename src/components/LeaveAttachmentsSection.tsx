import {
  Avatar,
  Box,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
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
import { ConfirmDialog, EmptyState, LoadingSkeleton, SectionCard, PageError } from ".";
import { useLeaveAttachments } from "../features/leave/hooks/useLeaveAttachments";
import { useUploadLeaveAttachment } from "../features/leave/hooks/useUploadLeaveAttachment";
import { useDeleteLeaveAttachment } from "../features/leave/hooks/useDeleteLeaveAttachment";
import { useSpecialLeaveAttachments } from "../features/leave/hooks/useSpecialLeaveAttachments";
import { useUploadSpecialLeaveAttachment } from "../features/leave/hooks/useUploadSpecialLeaveAttachment";
import { useDeleteSpecialLeaveAttachment } from "../features/leave/hooks/useDeleteSpecialLeaveAttachment";
import { useDownloadLeaveAttachment } from "../features/leave/hooks/useDownloadLeaveAttachment";
import { useDownloadSpecialLeaveAttachment } from "../features/leave/hooks/useDownloadSpecialLeaveAttachment";
import type { LeaveAttachmentDto } from "../features/leave/api/leaveAttachmentsApi";

function getFileCategory(contentType: string): string {
  const base = contentType.split("/")[0] ?? "";
  if (base === "image") return "Image";
  if (base === "application") {
    const sub = contentType.split("/")[1] ?? "";
    if (sub === "pdf") return "PDF";
    if (sub === "msword" || sub === "vnd.openxmlformats-officedocument.wordprocessingml.document")
      return "Document";
  }
  if (base === "text") return "Text";
  return "File";
}

function getFileIcon(ext: string): string {
  const lc = ext.toLowerCase();
  if (["pdf"].includes(lc)) return "📄";
  if (["doc", "docx"].includes(lc)) return "📝";
  if (["jpg", "jpeg", "png", "gif"].includes(lc)) return "🖼";
  return "📎";
}

function isPdfOrImage(attachment: LeaveAttachmentDto): boolean {
  const ext = attachment.fileName.split(".").pop()?.toLowerCase() ?? "";
  return ["pdf", "jpg", "jpeg", "png"].includes(ext);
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

  const isSpecial = type === "special";

  // --- Always call ALL hooks unconditionally ---
  const regularAttachments = useLeaveAttachments(leaveId);
  const specialAttachments = useSpecialLeaveAttachments(leaveId);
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

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      showError(t("common.fileTooLarge"));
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
      showError(t("common.invalidFileType"));
      return;
    }

    uploadMutation
      .mutateAsync({ leaveId, file })
      .then((result) => {
        if (result.success) {
          showSuccess(result.message || successMessage);
        } else {
          showError(result.message || t("common.uploadError"));
        }
      })
      .catch(() => {
        showError(t("common.uploadError"));
      });

    // Reset the input so the same file can be re-selected
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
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
          showError(result.message || t("common.deleteError"));
        }
      })
      .catch(() => {
        showError(t("common.deleteError"));
      });
  }

  function handleDownload(attachment: LeaveAttachmentDto) {
    downloadMutation
      .mutateAsync({ attachmentId: attachment.id })
      .then((blobResult) => {
        if (blobResult.success && blobResult.data) {
          const blob = blobResult.data as Blob;
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = attachment.fileName;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
        } else {
          showError(blobResult.message || t("common.downloadError"));
        }
      })
      .catch(() => {
        showError(t("common.downloadError"));
      });
  }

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
          <PageError message={error?.message ?? t("leave.loadError")} />
        </Box>
      )}

      {!isLoading && !isError && attachments.length === 0 && (
        <EmptyState
          title={t("leaveDocuments.noDocuments")}
          description={t("leaveDocuments.noDocumentsDescription")}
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
                >
                  {t("leaveDocuments.addDocument")}
                </Button>
              </>
            ) : undefined
          }
        />
      )}

      {!isLoading && !isError && attachments.length > 0 && (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t("leaveDocuments.fileName")}</TableCell>
                <TableCell>{t("leaveDocuments.category")}</TableCell>
                <TableCell align="right">{t("leaveDocuments.date")}</TableCell>
                <TableCell align="right">{t("leave.actions")}</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {attachments.map((attachment) => {
                const ext = attachment.fileName.split(".").pop()?.toLowerCase() ?? "";
                const isPdfOrImg = isPdfOrImage(attachment);

                return (
                  <TableRow key={attachment.id} hover>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            fontSize: "1rem",
                            bgcolor: "grey.100",
                          }}
                        >
                          {getFileIcon(ext)}
                        </Avatar>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {attachment.name || attachment.fileName}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {getFileCategory(attachment.contentType)}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {attachment.uploadDate
                          ? new Date(attachment.uploadDate).toLocaleDateString()
                          : "—"}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                        {isPdfOrImg && (
                          <Tooltip title={t("leaveDocuments.preview")}>
                            <IconButton
                              size="small"
                              onClick={() => handleDownload(attachment)}
                              disabled={downloadMutation.isPending}
                              sx={{ color: "primary.main" }}
                            >
                              👁
                            </IconButton>
                          </Tooltip>
                        )}

                        <Tooltip title={t("leaveDocuments.download")}>
                          <IconButton
                            size="small"
                            onClick={() => handleDownload(attachment)}
                            disabled={downloadMutation.isPending}
                            sx={{ color: "primary.main" }}
                          >
                            ↓
                          </IconButton>
                        </Tooltip>

                        {canDelete && (
                          <Tooltip title={t("employee.delete")}>
                            <IconButton
                              size="small"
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
        </TableContainer>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title={t("leaveDocuments.deleteAttachment")}
        message={t("leaveDocuments.deleteAttachmentConfirm")}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteOpen(false);
          setSelectedAttachment(null);
        }}
      />
    </SectionCard>
  );
}
