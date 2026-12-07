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
import { ConfirmDialog, ProfilePhotoEditorDialog } from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ALLOWED_PHOTO_CONTENT_TYPES,
  ALLOWED_PHOTO_EXTENSIONS,
  MAX_PHOTO_SIZE,
  getInitials,
} from "../../employee/utils/photoUtils";
import { useDeleteMyProfilePhoto } from "../hooks/useDeleteMyProfilePhoto";
import { useMyProfilePhoto } from "../hooks/useMyProfilePhoto";
import { useUploadMyProfilePhoto } from "../hooks/useUploadMyProfilePhoto";

const PHOTO_ACCEPT_ATTR = ".jpg,.jpeg,.png,image/jpeg,image/png";

interface MyProfilePhotoProps {
  fullName: string;
}

export function MyProfilePhoto({
  fullName,
}: MyProfilePhotoProps) {
  const { t } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const {
    data: photo,
    isLoading: photoLoading,
  } = useMyProfilePhoto();

  const uploadPhoto = useUploadMyProfilePhoto();
  const deletePhoto = useDeleteMyProfilePhoto();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [editorFile, setEditorFile] = useState<File | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [processedFile, setProcessedFile] = useState<File | null>(null);
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);

  useLayoutEffect(() => {
    if (!processedFile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProcessedUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(processedFile);
    setProcessedUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [processedFile]);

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

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.profile.viewProfile,
  );

  const isBusy = uploadPhoto.isPending || deletePhoto.isPending;
  const hasPhoto = photoUrl !== null;
  const hasVisiblePhoto = hasPhoto || processedUrl !== null;

  const altText = t("employee.profilePhoto.alt", {
    name: fullName,
  });
  const uploadLabel = hasVisiblePhoto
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

    setEditorFile(file);
    setEditorOpen(true);
  }

  function handleEditorCancel() {
    setEditorOpen(false);
  }

  function handleEditorApply(processed: File) {
    setEditorOpen(false);
    setProcessedFile(processed);

    uploadPhoto.mutate(processed, {
      onSuccess: (result) => {
        if (result.success) {
          setProcessedFile(null);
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
    });
  }

  function handleDeleteConfirm() {
    if (deletePhoto.isPending) return;

    deletePhoto.mutate(undefined, {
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
            src={processedUrl ?? photoUrl ?? undefined}
            alt={altText}
            role={hasVisiblePhoto ? undefined : "img"}
            aria-label={hasVisiblePhoto ? undefined : altText}
            sx={
              hasVisiblePhoto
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
            {getInitials(fullName)}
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

      {canView && (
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

      {canView && (
        <Typography
          variant="caption"
          sx={{ color: "text.secondary", textAlign: "center" }}
        >
          {isBusy
            ? statusLabel
            : hasVisiblePhoto || photoLoading
              ? processedUrl !== null && !hasPhoto
                ? t("employee.profilePhoto.selected")
                : null
              : t("myProfile.noPhoto")}
        </Typography>
      )}

      <ProfilePhotoEditorDialog
        open={editorOpen}
        file={editorFile}
        onCancel={handleEditorCancel}
        onApply={handleEditorApply}
      />

      <ConfirmDialog
        open={confirmOpen}
        title={t("employee.profilePhoto.confirmRemoveTitle")}
        message={t("employee.profilePhoto.confirmRemoveMessage")}
        itemName={fullName}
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
