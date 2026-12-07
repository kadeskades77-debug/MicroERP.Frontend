import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import {
  Avatar,
  Box,
  CircularProgress,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import { useLayoutEffect, useRef, useState } from "react";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { ConfirmDialog } from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { useDeleteEmployeeProfilePhoto } from "../hooks/useDeleteEmployeeProfilePhoto";
import { useEmployeeProfilePhoto } from "../hooks/useEmployeeProfilePhoto";
import { useUploadEmployeeProfilePhoto } from "../hooks/useUploadEmployeeProfilePhoto";
import {
  ALLOWED_PHOTO_CONTENT_TYPES,
  ALLOWED_PHOTO_EXTENSIONS,
  MAX_PHOTO_SIZE,
  PHOTO_ACCEPT_ATTR,
  getInitials,
} from "../utils/photoUtils";

interface EmployeeProfilePhotoProps {
  employeeId: number;
  employeeName: string;
}

export function EmployeeProfilePhoto({
  employeeId,
  employeeName,
}: EmployeeProfilePhotoProps) {
  const { t } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const {
    data: photo,
    isLoading: photoLoading,
  } = useEmployeeProfilePhoto(employeeId);

  const uploadPhoto = useUploadEmployeeProfilePhoto();
  const deletePhoto = useDeleteEmployeeProfilePhoto();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  // Object URLs are an external browser resource: they must be created
  // after commit and revoked when the blob changes or on unmount.
  useLayoutEffect(() => {
    if (!photo) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPhotoUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(photo);
    setPhotoUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [photo]);

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.employee.update,
  );

  const isBusy = uploadPhoto.isPending || deletePhoto.isPending;
  const hasPhoto = photoUrl !== null;

  const altText = t("employee.profilePhoto.alt", {
    name: employeeName,
  });
  const uploadLabel = hasPhoto
    ? t("employee.profilePhoto.replace")
    : t("employee.profilePhoto.upload");
  const removeLabel = t("employee.profilePhoto.remove");
  const statusLabel = uploadPhoto.isPending
    ? t("employee.profilePhoto.uploading")
    : deletePhoto.isPending
      ? t("employee.profilePhoto.removing")
      : uploadLabel;

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    // Reset so the same file can be re-selected later.
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (!file) return;
    if (isBusy) return;

    if (file.size > MAX_PHOTO_SIZE) {
      showError(t("employee.profilePhoto.fileTooLarge"));
      return;
    }

    const fileName = file.name.toLowerCase();
    const hasAllowedExtension = ALLOWED_PHOTO_EXTENSIONS.some(
      (extension) => fileName.endsWith(extension),
    );
    const hasAllowedContentType =
      !file.type || ALLOWED_PHOTO_CONTENT_TYPES.includes(file.type);

    if (!hasAllowedExtension || !hasAllowedContentType) {
      showError(t("employee.profilePhoto.invalidFileType"));
      return;
    }

    uploadPhoto.mutate(
      { id: employeeId, file },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(
              result.message ||
                t("employee.profilePhoto.uploadSuccess"),
            );
          } else {
            showError(
              result.message ||
                t("employee.profilePhoto.uploadError"),
            );
          }
        },
        onError: (error) => {
          showError(
            getApiErrorMessage(
              error,
              t("employee.profilePhoto.uploadError"),
            ),
          );
        },
      },
    );
  }

  function handleDeleteConfirm() {
    if (deletePhoto.isPending) return;

    deletePhoto.mutate(employeeId, {
      onSuccess: (result) => {
        if (result.success) {
          setConfirmOpen(false);
          showSuccess(
            result.message ||
              t("employee.profilePhoto.removeSuccess"),
          );
        } else {
          showError(
            result.message ||
              t("employee.profilePhoto.removeError"),
          );
        }
      },
      onError: (error) => {
        showError(
          getApiErrorMessage(
            error,
            t("employee.profilePhoto.removeError"),
          ),
        );
      },
    });
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 1,
        flexShrink: 0,
      }}
    >
      <Box
        sx={{
          position: "relative",
          display: "inline-flex",
          borderRadius: "50%",
        }}
        aria-busy={isBusy || photoLoading}
      >
        {photoLoading ? (
          <Box
            sx={{
              width: 72,
              height: 72,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CircularProgress
              size={32}
              role="status"
              aria-label={t("common.loading")}
            />
          </Box>
        ) : (
          <Avatar
            src={photoUrl ?? undefined}
            alt={altText}
            role={hasPhoto ? undefined : "img"}
            aria-label={hasPhoto ? undefined : altText}
            sx={
              hasPhoto
                ? { width: 72, height: 72 }
                : {
                    width: 72,
                    height: 72,
                    fontSize: "1.5rem",
                    fontWeight: 700,
                    bgcolor: "primary.light",
                    color: "primary.dark",
                  }
            }
          >
            {getInitials(employeeName)}
          </Avatar>
        )}

        {isBusy && (
          <Box
            sx={{
              position: "absolute",
              bottom: -2,
              insetInlineEnd: -2,
              display: "flex",
              p: 0.25,
              borderRadius: "50%",
              bgcolor: "background.paper",
              border: 1,
              borderColor: "divider",
            }}
          >
            <CircularProgress
              size={16}
              role="status"
              aria-label={statusLabel}
            />
          </Box>
        )}
      </Box>

      {canUpdate && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            hidden
            accept={PHOTO_ACCEPT_ATTR}
            aria-label={uploadLabel}
            onChange={handleFileChange}
          />
          <Tooltip title={uploadLabel}>
            <span>
              <IconButton
                size="small"
                aria-label={uploadLabel}
                disabled={isBusy}
                onClick={() => fileInputRef.current?.click()}
              >
                <CloudUploadOutlinedIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>

          {hasPhoto && (
            <Tooltip title={removeLabel}>
              <span>
                <IconButton
                  size="small"
                  aria-label={removeLabel}
                  disabled={isBusy}
                  onClick={() => setConfirmOpen(true)}
                >
                  <DeleteOutlinedIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          )}
        </Box>
      )}

      {canUpdate && (
        <Typography
          variant="caption"
          sx={{ color: "text.secondary", textAlign: "center" }}
        >
          {statusLabel}
        </Typography>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title={t("employee.profilePhoto.confirmRemoveTitle")}
        message={t("employee.profilePhoto.confirmRemoveMessage")}
        itemName={employeeName}
        confirmLabel={removeLabel}
        confirmColor="error"
        loading={deletePhoto.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          if (!deletePhoto.isPending) setConfirmOpen(false);
        }}
      />
    </Box>
  );
}
