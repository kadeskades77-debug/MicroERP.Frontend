import { zodResolver } from "@hookform/resolvers/zod";
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useState, type KeyboardEvent } from "react";
import { useForm } from "react-hook-form";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  SectionCard,
  StatusBadge,
  TableRegion,
} from "../../../components";
import { useCreateEmployeeDocument } from "../hooks/useCreateEmployeeDocument";
import { useDeleteEmployeeDocument } from "../hooks/useDeleteEmployeeDocument";
import { useDownloadEmployeeDocument } from "../hooks/useDownloadEmployeeDocument";
import { useEmployeeDocuments } from "../hooks/useEmployeeDocuments";
import { useUpdateEmployeeDocument } from "../hooks/useUpdateEmployeeDocument";
import {
  createEmployeeDocumentSchema,
  type CreateEmployeeDocumentFormData,
} from "../schemas/createEmployeeDocumentSchema";
import {
  updateEmployeeDocumentSchema,
  type UpdateEmployeeDocumentFormData,
} from "../schemas/updateEmployeeDocumentSchema";
import type { EmployeeDocumentDto } from "../types/employeeDocument.types";

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function getExpiryStatus(
  expiryDate: string | null,
): "expired" | "expiringSoon" | "valid" | null {
  if (!expiryDate) return null;
  const now = new Date();
  const expiry = new Date(expiryDate);
  if (expiry < now) return "expired";
  const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  if (expiry < thirtyDays) return "expiringSoon";
  return "valid";
}

function getFileIcon(fileName: string): string {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (["pdf"].includes(ext)) return "📄";
  if (["doc", "docx"].includes(ext)) return "📝";
  if (["xls", "xlsx"].includes(ext)) return "📊";
  if (["jpg", "jpeg", "png", "gif"].includes(ext)) return "🖼";
  if (["zip", "rar"].includes(ext)) return "📦";
  return "📎";
}

function pickFile(onFile: (file: File) => void) {
  const input = document.createElement("input");
  input.type = "file";
  input.onchange = (event) => {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) onFile(file);
  };
  input.click();
}

function filePickerKeyboardProps(onPick: () => void) {
  return {
    role: "button" as const,
    tabIndex: 0,
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      onPick();
    },
  };
}

interface Props {
  employeeId: number;
}

export function EmployeeDocumentsSection({ employeeId }: Props) {
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employeeDocuments.view,
  );
  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.employeeDocuments.create,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.employeeDocuments.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.employeeDocuments.delete,
  );

  const { data, isLoading, isError, error } =
    useEmployeeDocuments(employeeId);

  const createDoc = useCreateEmployeeDocument();
  const updateDoc = useUpdateEmployeeDocument();
  const deleteDoc = useDeleteEmployeeDocument();
  const downloadDoc = useDownloadEmployeeDocument();

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] =
    useState<EmployeeDocumentDto | null>(null);

  const createForm = useForm<CreateEmployeeDocumentFormData>({
    resolver: zodResolver(createEmployeeDocumentSchema),
    defaultValues: {
      name: "",
      file: undefined as unknown as File,
      issueDate: "",
      expiryDate: "",
      notes: "",
    },
  });

  const editForm = useForm<UpdateEmployeeDocumentFormData>({
    resolver: zodResolver(updateEmployeeDocumentSchema),
    defaultValues: {
      name: "",
      file: undefined as unknown as File,
      issueDate: "",
      expiryDate: "",
      notes: "",
    },
  });

  function handleCreateOpen() {
    createForm.reset({
      name: "",
      file: undefined as unknown as File,
      issueDate: "",
      expiryDate: "",
      notes: "",
    });
    setCreateOpen(true);
  }

  function handleCreateSubmit(data: CreateEmployeeDocumentFormData) {
    createDoc.mutate(
      {
        employeeId,
        data: {
          name: data.name,
          file: data.file,
          issueDate: data.issueDate || null,
          expiryDate: data.expiryDate || null,
          notes: data.notes || null,
        },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            setCreateOpen(false);
          } else {
            alert(result.message || t("employeeDocuments.createError"));
          }
        },
        onError: () => {
          alert(t("employeeDocuments.createError"));
        },
      },
    );
  }

  function handleEditOpen(doc: EmployeeDocumentDto) {
    setSelectedDoc(doc);
    editForm.reset({
      name: doc.name,
      file: undefined as unknown as File,
      issueDate: doc.issueDate ?? "",
      expiryDate: doc.expiryDate ?? "",
      notes: doc.notes ?? "",
    });
    setEditOpen(true);
  }

  function handleEditSubmit(data: UpdateEmployeeDocumentFormData) {
    if (!selectedDoc) return;

    updateDoc.mutate(
      {
        employeeId,
        id: selectedDoc.id,
        data: {
          name: data.name || undefined,
          file: data.file || undefined,
          issueDate: data.issueDate || undefined,
          expiryDate: data.expiryDate || undefined,
          notes: data.notes || undefined,
        },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            setEditOpen(false);
            setSelectedDoc(null);
          } else {
            alert(result.message || t("employeeDocuments.updateError"));
          }
        },
        onError: () => {
          alert(t("employeeDocuments.updateError"));
        },
      },
    );
  }

  function handleDeleteOpen(doc: EmployeeDocumentDto) {
    setSelectedDoc(doc);
    setDeleteOpen(true);
  }

  function handleDeleteConfirm() {
    if (!selectedDoc) return;

    deleteDoc.mutate(
      { employeeId, id: selectedDoc.id },
      {
        onSuccess: (result) => {
          if (result.success) {
            setDeleteOpen(false);
            setSelectedDoc(null);
          } else {
            alert(result.message || t("employeeDocuments.deleteError"));
          }
        },
        onError: () => {
          alert(t("employeeDocuments.deleteError"));
        },
      },
    );
  }

  function handleDownload(doc: EmployeeDocumentDto) {
    downloadDoc.mutate(
      { employeeId, id: doc.id },
      {
        onSuccess: (blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = doc.fileName;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
        },
        onError: () => {
          alert(t("employeeDocuments.downloadError"));
        },
      },
    );
  }

  if (!canView) return null;

  const documents = data?.data ?? [];

  return (
    <SectionCard
      title={t("employeeDocuments.title")}
      subtitle={t("employeeDocuments.subtitle")}
      action={
        canCreate ? (
          <Button
            variant="contained"
            size="small"
            onClick={handleCreateOpen}
            startIcon={<Box component="span" sx={{ fontSize: "1.1em" }}>+</Box>}
          >
            {t("employeeDocuments.addDocument")}
          </Button>
        ) : undefined
      }
    >
      {isLoading && <LoadingSkeleton rows={3} columns={7} />}

      {isError && (
        <Box sx={{ py: 2 }}>
          <PageError message={error?.message ?? t("employee.loadError")} />
        </Box>
      )}

      {!isLoading && !isError && documents.length === 0 && (
        <EmptyState
          title={t("employeeDocuments.noDocuments")}
          description={t("employeeDocuments.noDocumentsDescription")}
          action={
            canCreate ? (
              <Button
                variant="contained"
                size="small"
                onClick={handleCreateOpen}
              >
                {t("employeeDocuments.addDocument")}
              </Button>
            ) : undefined
          }
        />
      )}

      {!isLoading && !isError && documents.length > 0 && (
        <TableRegion label={t("employeeDocuments.title")}>
          <Table aria-label={t("employeeDocuments.title")}>
            <TableHead>
              <TableRow>
                <TableCell>{t("employeeDocuments.name")}</TableCell>
                <TableCell>{t("employeeDocuments.fileName")}</TableCell>
                <TableCell>{t("employeeDocuments.contentType")}</TableCell>
                <TableCell sx={{ textAlign: "end" }}>{t("employeeDocuments.fileSize")}</TableCell>
                <TableCell>{t("employeeDocuments.issueDate")}</TableCell>
                <TableCell>{t("employeeDocuments.expiryDate")}</TableCell>
                <TableCell>{t("employeeDocuments.notes")}</TableCell>
                <TableCell sx={{ textAlign: "end" }}>{t("employee.actions")}</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {documents.map((doc) => {
                const expiryStatus = getExpiryStatus(doc.expiryDate);
                return (
                  <TableRow key={doc.id} hover>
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
                          {getFileIcon(doc.fileName)}
                        </Avatar>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 600 }}
                        >
                          {doc.name}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {doc.fileName}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {doc.contentType}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ textAlign: "end" }}>
                      <Typography variant="body2" sx={{ color: "text.secondary", fontVariantNumeric: "tabular-nums" }}>
                        {formatFileSize(doc.fileSize)}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {doc.issueDate ?? "—"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      {doc.expiryDate ? (
                        <StatusBadge
                          label={
                            expiryStatus === "expired"
                              ? t("employeeDocuments.expired")
                              : expiryStatus === "expiringSoon"
                                ? t("employeeDocuments.expiringSoon")
                                : doc.expiryDate
                          }
                          variant={
                            expiryStatus === "expired"
                              ? "danger"
                              : expiryStatus === "expiringSoon"
                                ? "warning"
                                : "active"
                          }
                        />
                      ) : (
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          —
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          color: "text.secondary",
                          maxWidth: 150,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {doc.notes ?? "—"}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ textAlign: "end" }}>
                      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                        <Tooltip title={t("employeeDocuments.download")}>
                          <IconButton
                            size="small"
                            onClick={() => handleDownload(doc)}
                            disabled={downloadDoc.isPending}
                            sx={{ color: "primary.main" }}
                          >
                            ↓
                          </IconButton>
                        </Tooltip>

                        {canUpdate && (
                          <Tooltip title={t("employee.edit")}>
                            <IconButton
                              size="small"
                              onClick={() => handleEditOpen(doc)}
                              sx={{ color: "text.secondary" }}
                            >
                              ✎
                            </IconButton>
                          </Tooltip>
                        )}

                        {canDelete && (
                          <Tooltip title={t("employee.delete")}>
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteOpen(doc)}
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

      {/* Create Dialog */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 600, fontSize: "1.125rem" }}>
          {t("employeeDocuments.addDocument")}
        </DialogTitle>

        <DialogContent>
          <Box
            component="form"
            onSubmit={createForm.handleSubmit(handleCreateSubmit)}
            noValidate
            sx={{ pt: 1 }}
          >
            <Stack spacing={2.5}>
              <TextField
                label={t("employeeDocuments.name")}
                fullWidth
                disabled={createDoc.isPending}
                error={!!createForm.formState.errors.name}
                helperText={
                  createForm.formState.errors.name?.message
                }
                {...createForm.register("name")}
              />

              <Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 0.5, fontWeight: 500 }}
                >
                  {t("employeeDocuments.file")}
                </Typography>
                <Box
                  sx={{
                    border: 2,
                    borderStyle: "dashed",
                    borderColor: "divider",
                    borderRadius: 2,
                    p: 3,
                    textAlign: "center",
                    cursor: "pointer",
                    "&:hover": {
                      borderColor: "primary.main",
                      backgroundColor: "action.hover",
                    },
                    transition: "all 0.15s ease",
                  }}
                  {...filePickerKeyboardProps(() =>
                    pickFile((file) => createForm.setValue("file", file)),
                  )}
                  onClick={() =>
                    pickFile((file) => createForm.setValue("file", file))
                  }
                >
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    {t("employeeDocuments.dragDropText")}
                  </Typography>
                </Box>
                {createForm.formState.errors.file && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, display: "block" }}>
                    {createForm.formState.errors.file.message}
                  </Typography>
                )}
              </Box>

              <TextField
                label={t("employeeDocuments.issueDate")}
                type="date"
                fullWidth
                disabled={createDoc.isPending}
                slotProps={{ inputLabel: { shrink: true } }}
                {...createForm.register("issueDate")}
              />

              <TextField
                label={t("employeeDocuments.expiryDate")}
                type="date"
                fullWidth
                disabled={createDoc.isPending}
                slotProps={{ inputLabel: { shrink: true } }}
                {...createForm.register("expiryDate")}
              />

              <TextField
                label={t("employeeDocuments.notes")}
                fullWidth
                multiline
                rows={3}
                disabled={createDoc.isPending}
                {...createForm.register("notes")}
              />
            </Stack>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setCreateOpen(false)}
            disabled={createDoc.isPending}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>

          <Button
            onClick={createForm.handleSubmit(handleCreateSubmit)}
            variant="contained"
            disabled={createDoc.isPending}
            sx={{ minWidth: 100 }}
          >
            {createDoc.isPending ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("common.save")
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={editOpen}
        onClose={() => {
          setEditOpen(false);
          setSelectedDoc(null);
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 600, fontSize: "1.125rem" }}>
          {t("employeeDocuments.editDocument")}
        </DialogTitle>

        <DialogContent>
          <Box
            component="form"
            onSubmit={editForm.handleSubmit(handleEditSubmit)}
            noValidate
            sx={{ pt: 1 }}
          >
            <Stack spacing={2.5}>
              <TextField
                label={t("employeeDocuments.name")}
                fullWidth
                disabled={updateDoc.isPending}
                error={!!editForm.formState.errors.name}
                helperText={
                  editForm.formState.errors.name?.message
                }
                {...editForm.register("name")}
              />

              <Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 0.5, fontWeight: 500 }}
                >
                  {t("employeeDocuments.file")} ({t("employeeDocuments.selectFile")})
                </Typography>
                <Box
                  sx={{
                    border: 2,
                    borderStyle: "dashed",
                    borderColor: "divider",
                    borderRadius: 2,
                    p: 3,
                    textAlign: "center",
                    cursor: "pointer",
                    "&:hover": {
                      borderColor: "primary.main",
                      backgroundColor: "action.hover",
                    },
                    transition: "all 0.15s ease",
                  }}
                  {...filePickerKeyboardProps(() =>
                    pickFile((file) => editForm.setValue("file", file)),
                  )}
                  onClick={() =>
                    pickFile((file) => editForm.setValue("file", file))
                  }
                >
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    {t("employeeDocuments.dragDropText")}
                  </Typography>
                </Box>
                {editForm.formState.errors.file && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, display: "block" }}>
                    {editForm.formState.errors.file.message}
                  </Typography>
                )}
              </Box>

              <TextField
                label={t("employeeDocuments.issueDate")}
                type="date"
                fullWidth
                disabled={updateDoc.isPending}
                slotProps={{ inputLabel: { shrink: true } }}
                {...editForm.register("issueDate")}
              />

              <TextField
                label={t("employeeDocuments.expiryDate")}
                type="date"
                fullWidth
                disabled={updateDoc.isPending}
                slotProps={{ inputLabel: { shrink: true } }}
                {...editForm.register("expiryDate")}
              />

              <TextField
                label={t("employeeDocuments.notes")}
                fullWidth
                multiline
                rows={3}
                disabled={updateDoc.isPending}
                {...editForm.register("notes")}
              />
            </Stack>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => {
              setEditOpen(false);
              setSelectedDoc(null);
            }}
            disabled={updateDoc.isPending}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>

          <Button
            onClick={editForm.handleSubmit(handleEditSubmit)}
            variant="contained"
            disabled={updateDoc.isPending}
            sx={{ minWidth: 100 }}
          >
            {updateDoc.isPending ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("common.save")
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <ConfirmDialog
        open={deleteOpen}
        title={t("employee.delete")}
        message={t("employeeDocuments.confirmDelete")}
        itemName={selectedDoc?.name}
        confirmLabel={t("employee.delete")}
        confirmColor="error"
        loading={deleteDoc.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteOpen(false);
          setSelectedDoc(null);
        }}
      />
    </SectionCard>
  );
}
