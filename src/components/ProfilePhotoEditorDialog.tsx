import Rotate90DegreesCcwIcon from "@mui/icons-material/Rotate90DegreesCcw";
import Rotate90DegreesCwIcon from "@mui/icons-material/Rotate90DegreesCw";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Slider,
  Tooltip,
  Typography,
} from "@mui/material";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

import { useTranslation } from "../app/i18n";
import { useSnackbar } from "../app/providers/SnackbarContext";
import {
  PROFILE_PHOTO_MAX_ZOOM,
  PhotoProcessingError,
  computeCropMetrics,
  processProfilePhoto,
  type PhotoProcessPhase,
  type PhotoRotation,
} from "../utils/imageProcessing";

const CROP_BOX_MAX = 320;
const PREVIEW_SIZE = 72;
const KEYBOARD_STEP = 24;

interface ProfilePhotoEditorDialogProps {
  open: boolean;
  file: File | null;
  onCancel: () => void;
  onApply: (file: File) => void;
}

interface ImageSize {
  width: number;
  height: number;
}

function ProfilePhotoEditorDialogInner({
  open,
  file,
  onCancel,
  onApply,
}: ProfilePhotoEditorDialogProps) {
  const { t } = useTranslation();
  const { showError } = useSnackbar();

  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [natural, setNatural] = useState<ImageSize | null>(null);
  const [surface, setSurface] = useState<HTMLDivElement | null>(null);
  const [boxSize, setBoxSize] = useState(0);
  const [rotation, setRotation] = useState<PhotoRotation>(0);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [phase, setPhase] =
    useState<PhotoProcessPhase>("processing");

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const handleSurfaceRef = useCallback(
    (node: HTMLDivElement | null) => setSurface(node),
    [],
  );

  // Object URLs are external browser resources: they are created
  // after commit and revoked when the file changes or on unmount.
  useLayoutEffect(() => {
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setImageSrc(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  useLayoutEffect(() => {
    if (!surface) return;

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      setBoxSize(Math.round(width));
    });

    observer.observe(surface);
    return () => observer.disconnect();
  }, [surface]);

  const metrics =
    imageSrc && natural && boxSize > 0
      ? computeCropMetrics(
          natural,
          rotation,
          zoom,
          offset.x,
          offset.y,
          boxSize,
        )
      : null;

  const canApply = Boolean(file && metrics && !busy);

  function rotate(delta: PhotoRotation) {
    if (busy) return;
    setRotation(
      (current) => (((current + delta) % 360) as PhotoRotation),
    );
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!metrics || busy) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    setOffset({
      x: drag.originX + (event.clientX - drag.startX),
      y: drag.originY + (event.clientY - drag.startY),
    });
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!metrics || busy) return;

    switch (event.key) {
      case "ArrowLeft":
        setOffset((current) => ({ ...current, x: current.x - KEYBOARD_STEP }));
        break;
      case "ArrowRight":
        setOffset((current) => ({ ...current, x: current.x + KEYBOARD_STEP }));
        break;
      case "ArrowUp":
        setOffset((current) => ({ ...current, y: current.y - KEYBOARD_STEP }));
        break;
      case "ArrowDown":
        setOffset((current) => ({ ...current, y: current.y + KEYBOARD_STEP }));
        break;
      default:
        return;
    }

    event.preventDefault();
  }

  async function handleApply() {
    if (!file || !metrics || busy) return;

    setBusy(true);
    setPhase("processing");

    try {
      // Let React paint the busy state before the heavy work starts.
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );

      const processed = await processProfilePhoto(
        file,
        {
          rotation,
          zoom,
          offsetX: offset.x,
          offsetY: offset.y,
          boxSize,
        },
        setPhase,
      );

      onApply(processed);
    } catch (error) {
      const code =
        error instanceof PhotoProcessingError ? error.code : "unknown";
      showError(
        code === "tooLarge"
          ? t("employee.profilePhoto.fileTooLarge")
          : t("employee.profilePhoto.processError"),
      );
    } finally {
      setBusy(false);
    }
  }

  function handleCancel() {
    if (busy) return;
    onCancel();
  }

  const statusText =
    phase === "compressing"
      ? t("employee.profilePhoto.compressing")
      : t("employee.profilePhoto.processing");

  const surfaceTransform =
    metrics && imageSrc && natural
      ? {
          left:
            boxSize / 2 +
            metrics.offsetX -
            (natural.width * metrics.scale) / 2,
          top:
            boxSize / 2 +
            metrics.offsetY -
            (natural.height * metrics.scale) / 2,
          width: natural.width * metrics.scale,
          height: natural.height * metrics.scale,
          transform: `rotate(${rotation}deg)`,
        }
      : null;

  const previewScale = boxSize > 0 ? PREVIEW_SIZE / boxSize : 0;
  const previewTransform =
    metrics && imageSrc && natural && previewScale > 0
      ? {
          left:
            PREVIEW_SIZE / 2 +
            metrics.offsetX * previewScale -
            (natural.width * metrics.scale * previewScale) / 2,
          top:
            PREVIEW_SIZE / 2 +
            metrics.offsetY * previewScale -
            (natural.height * metrics.scale * previewScale) / 2,
          width: natural.width * metrics.scale * previewScale,
          height: natural.height * metrics.scale * previewScale,
          transform: `rotate(${rotation}deg)`,
        }
      : null;

  return (
    <Dialog
      open={open}
      onClose={handleCancel}
      maxWidth="xs"
      fullWidth
      aria-busy={busy}
      slotProps={{
        paper: {
          sx: { mx: 2 },
        },
      }}
    >
      <DialogTitle sx={{ fontWeight: 600, fontSize: "1.125rem" }}>
        {t("employee.profilePhoto.cropTitle")}
      </DialogTitle>

      <DialogContent>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: "center",
            justifyContent: "center",
            gap: 2.5,
          }}
        >
          <Box
            ref={handleSurfaceRef}
            role="group"
            aria-label={t("employee.profilePhoto.cropArea")}
            tabIndex={metrics ? 0 : -1}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={handleKeyDown}
            sx={{
              position: "relative",
              width: "100%",
              maxWidth: CROP_BOX_MAX,
              aspectRatio: "1 / 1",
              flexShrink: 0,
              overflow: "hidden",
              borderRadius: 1,
              border: 1,
              borderColor: "divider",
              bgcolor: "grey.900",
              cursor: metrics && !busy ? "grab" : "default",
              touchAction: "none",
              outlineOffset: 2,
            }}
          >
            {imageSrc && (
              <Box
                component="img"
                src={imageSrc}
                alt=""
                draggable={false}
                onLoad={(event) => {
                  const element = event.currentTarget;
                  setNatural({
                    width: element.naturalWidth,
                    height: element.naturalHeight,
                  });
                  setLoadFailed(false);
                }}
                onError={() => {
                  setLoadFailed(true);
                  showError(t("employee.profilePhoto.processError"));
                }}
                sx={{
                  position: "absolute",
                  maxWidth: "none",
                  userSelect: "none",
                  transformOrigin: "center",
                }}
                style={surfaceTransform ?? { opacity: 0 }}
              />
            )}

            {!metrics && (
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "column",
                  gap: 1,
                  px: 2,
                  textAlign: "center",
                }}
              >
                {loadFailed ? (
                  <Typography variant="caption" role="status" color="error">
                    {t("employee.profilePhoto.processError")}
                  </Typography>
                ) : (
                  <CircularProgress
                    size={32}
                    role="status"
                    aria-label={t("common.loading")}
                  />
                )}
              </Box>
            )}

            {busy && (
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1,
                  bgcolor: "rgba(0, 0, 0, 0.55)",
                }}
              >
                <CircularProgress
                  size={32}
                  color="inherit"
                  role="status"
                  aria-label={statusText}
                />
                <Typography
                  variant="caption"
                  role="status"
                  sx={{ color: "common.white", textAlign: "center", px: 1 }}
                >
                  {statusText}
                </Typography>
              </Box>
            )}
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 0.5,
              minWidth: PREVIEW_SIZE,
            }}
          >
            <Box
              aria-label={t("employee.profilePhoto.preview")}
              sx={{
                position: "relative",
                width: PREVIEW_SIZE,
                height: PREVIEW_SIZE,
                overflow: "hidden",
                borderRadius: "50%",
                border: 1,
                borderColor: "divider",
                bgcolor: "grey.900",
              }}
            >
              {imageSrc && previewTransform && (
                <Box
                  component="img"
                  src={imageSrc}
                  alt=""
                  draggable={false}
                  sx={{
                    position: "absolute",
                    maxWidth: "none",
                    userSelect: "none",
                    transformOrigin: "center",
                  }}
                  style={previewTransform}
                />
              )}
            </Box>

            <Typography
              variant="caption"
              sx={{ color: "text.secondary" }}
            >
              {t("employee.profilePhoto.preview")}
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: 1,
            mt: 2.5,
          }}
        >
          <Tooltip title={t("employee.profilePhoto.rotateLeft")}>
            <span>
              <IconButton
                aria-label={t("employee.profilePhoto.rotateLeft")}
                disabled={!metrics || busy}
                onClick={() => rotate(270)}
              >
                <Rotate90DegreesCcwIcon />
              </IconButton>
            </span>
          </Tooltip>

          <Tooltip title={t("employee.profilePhoto.rotateRight")}>
            <span>
              <IconButton
                aria-label={t("employee.profilePhoto.rotateRight")}
                disabled={!metrics || busy}
                onClick={() => rotate(90)}
              >
                <Rotate90DegreesCwIcon />
              </IconButton>
            </span>
          </Tooltip>

          <Slider
            aria-label={t("employee.profilePhoto.zoom")}
            value={Math.round(zoom * 100)}
            min={100}
            max={PROFILE_PHOTO_MAX_ZOOM * 100}
            step={5}
            disabled={!metrics || busy}
            onChange={(_event, value) =>
              setZoom(Number(value) / 100)
            }
            sx={{ maxWidth: 180, ms: 1 }}
            size="small"
          />
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button
          onClick={handleCancel}
          disabled={busy}
          sx={{ color: "text.secondary" }}
        >
          {t("common.cancel")}
        </Button>
        <Button
          variant="contained"
          onClick={handleApply}
          disabled={!canApply}
          sx={{ minWidth: 100 }}
        >
          {busy ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            t("employee.profilePhoto.apply")
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function ProfilePhotoEditorDialog(
  props: ProfilePhotoEditorDialogProps,
) {
  // A different file remounts the editor so crop state can never
  // leak between images; reopening the same file keeps the
  // adjustments made before, which makes re-editing possible.
  const dialogKey = props.file
    ? `${props.file.name}:${props.file.size}:${props.file.lastModified}`
    : "empty";

  return <ProfilePhotoEditorDialogInner key={dialogKey} {...props} />;
}
