import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import PersonIcon from "@mui/icons-material/Person";
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import { useLayoutEffect, useRef, useState } from "react";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { ProfilePhotoEditorDialog } from "../../../components";
import {
  ALLOWED_PHOTO_CONTENT_TYPES,
  ALLOWED_PHOTO_EXTENSIONS,
  MAX_PHOTO_SIZE,
  PHOTO_ACCEPT_ATTR,
  getInitials,
} from "../utils/photoUtils";

interface EmployeePhotoFieldProps {
  value: File | null;
  onChange: (file: File | null) => void;
  currentPhotoUrl?: string | null;
  fullName?: string;
  disabled?: boolean;
  uploading?: boolean;
  onRemove?: () => void;
  removing?: boolean;
}

export function EmployeePhotoField({
  value,
  onChange,
  currentPhotoUrl = null,
  fullName = "",
  disabled = false,
  uploading = false,
  onRemove,
  removing = false,
}: EmployeePhotoFieldProps) {
  const { t } = useTranslation();
  const { showError } = useSnackbar();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  // Original source of the currently selected (processed) photo.
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  // Original source currently open in the editor.
  const [editorFile, setEditorFile] = useState<File | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);

  // Object URLs are an external browser resource: they must be created
  // after commit and revoked when the blob changes or on unmount.
  useLayoutEffect(() => {
    if (!value) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFileUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(value);
    setFileUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [value]);

  const name = fullName.trim();
  const previewUrl = fileUrl ?? currentPhotoUrl ?? null;
  const hasPreview = previewUrl !== null;

  const uploadLabel = hasPreview
    ? t("employee.profilePhoto.replace")
    : t("employee.profilePhoto.upload");
  const removeLabel = t("employee.profilePhoto.remove");
  const statusLabel = uploading
    ? t("employee.profilePhoto.uploading")
    : removing
      ? t("employee.profilePhoto.removing")
      : value
        ? t("employee.profilePhoto.selected")
        : uploadLabel;
  const altText = name
    ? t("employee.profilePhoto.alt", { name })
    : t("employee.profilePhoto.title");

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    // Reset so the same file can be re-selected later.
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (!file) return;
    if (disabled || uploading || removing) return;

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

    // The original file is kept so the crop/rotate step can be
    // reopened before the final upload.
    setEditorFile(file);
    setEditorOpen(true);
  }

  function handleClear() {
    setOriginalFile(null);
    setEditorFile(null);
    setEditorOpen(false);
    onChange(null);
  }

  function handleReopenEditor() {
    if (!originalFile) return;
    setEditorFile(originalFile);
    setEditorOpen(true);
  }

  function handleEditorCancel() {
    setEditorOpen(false);
  }

  function handleEditorApply(processed: File) {
    setOriginalFile(editorFile);
    setEditorOpen(false);
    onChange(processed);
  }

  const isBlocked = disabled || uploading || removing;
  const showRemove =
    onRemove !== undefined && currentPhotoUrl !== null && !value;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 1,
      }}
    >
      <Avatar
        src={previewUrl ?? undefined}
        alt={altText}
        role={hasPreview ? undefined : "img"}
        aria-label={hasPreview ? undefined : altText}
        sx={
          hasPreview
            ? { width: 88, height: 88 }
            : {
                width: 88,
                height: 88,
                fontSize: "1.75rem",
                fontWeight: 700,
                bgcolor: "primary.light",
                color: "primary.dark",
              }
        }
      >
        {name ? getInitials(name) : <PersonIcon fontSize="large" />}
      </Avatar>

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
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
          disabled={isBlocked}
        />
        <Tooltip title={uploadLabel}>
          <span>
            <IconButton
              size="small"
              aria-label={uploadLabel}
              disabled={isBlocked}
              onClick={() => fileInputRef.current?.click()}
            >
              <CloudUploadOutlinedIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>

        {value && originalFile && (
          <Button
            size="small"
            onClick={handleReopenEditor}
            disabled={isBlocked}
          >
            {t("employee.profilePhoto.edit")}
          </Button>
        )}

        {value && (
          <Button
            size="small"
            onClick={handleClear}
            disabled={isBlocked}
          >
            {t("common.clear")}
          </Button>
        )}

        {showRemove && (
          <Tooltip title={removeLabel}>
            <span>
              <IconButton
                size="small"
                aria-label={removeLabel}
                disabled={isBlocked}
                onClick={onRemove}
              >
                <DeleteOutlinedIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        )}

        {(uploading || removing) && (
          <CircularProgress
            size={16}
            role="status"
            aria-label={
              uploading
                ? t("employee.profilePhoto.uploading")
                : t("employee.profilePhoto.removing")
            }
          />
        )}
      </Box>

      <Typography
        variant="caption"
        role="status"
        sx={{ color: "text.secondary", textAlign: "center" }}
      >
        {statusLabel}
      </Typography>

      <ProfilePhotoEditorDialog
        open={editorOpen}
        file={editorFile}
        onCancel={handleEditorCancel}
        onApply={handleEditorApply}
      />
    </Box>
  );
}
