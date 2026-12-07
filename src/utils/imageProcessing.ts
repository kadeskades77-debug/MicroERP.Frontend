import {
  ALLOWED_PHOTO_CONTENT_TYPES,
  MAX_PHOTO_SIZE,
} from "../features/employee/utils/photoUtils";

export type PhotoRotation = 0 | 90 | 180 | 270;

export type PhotoProcessPhase = "processing" | "compressing";

export type PhotoProcessingErrorCode =
  | "decode"
  | "render"
  | "empty"
  | "tooLarge"
  | "readable";

export class PhotoProcessingError extends Error {
  code: PhotoProcessingErrorCode;

  constructor(code: PhotoProcessingErrorCode) {
    super(code);
    this.name = "PhotoProcessingError";
    this.code = code;
  }
}

export const PROFILE_PHOTO_OUTPUT_MAX = 512;
export const PROFILE_PHOTO_MIN_ZOOM = 1;
export const PROFILE_PHOTO_MAX_ZOOM = 4;

const JPEG_QUALITY_STEPS = [0.85, 0.8, 0.75, 0.7, 0.62, 0.55];

export interface NaturalSize {
  width: number;
  height: number;
}

export interface PhotoCropGeometry {
  rotation: PhotoRotation;
  zoom: number;
  offsetX: number;
  offsetY: number;
  boxSize: number;
}

export interface CropMetrics {
  scale: number;
  offsetX: number;
  offsetY: number;
  rotatedWidth: number;
  rotatedHeight: number;
}

export interface SourceRect {
  x: number;
  y: number;
  size: number;
  outputSize: number;
  metrics: CropMetrics;
}

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  if (Number.isNaN(value)) return min;
  return Math.min(Math.max(value, min), max);
}

function isSwapped(rotation: PhotoRotation): boolean {
  return rotation === 90 || rotation === 270;
}

/**
 * Shared crop math for the editor preview and the final render, so the
 * displayed crop and the uploaded image can never drift apart.
 */
export function computeCropMetrics(
  natural: NaturalSize,
  rotation: PhotoRotation,
  zoom: number,
  offsetX: number,
  offsetY: number,
  boxSize: number,
): CropMetrics {
  const rotatedWidth = isSwapped(rotation)
    ? natural.height
    : natural.width;
  const rotatedHeight = isSwapped(rotation)
    ? natural.width
    : natural.height;

  const coverScale = Math.max(
    boxSize / rotatedWidth,
    boxSize / rotatedHeight,
  );
  const safeZoom = clamp(
    zoom,
    PROFILE_PHOTO_MIN_ZOOM,
    PROFILE_PHOTO_MAX_ZOOM,
  );
  const scale = coverScale * safeZoom;

  const maxOffsetX = Math.max(
    0,
    (rotatedWidth * scale - boxSize) / 2,
  );
  const maxOffsetY = Math.max(
    0,
    (rotatedHeight * scale - boxSize) / 2,
  );

  return {
    scale,
    offsetX: clamp(offsetX, -maxOffsetX, maxOffsetX),
    offsetY: clamp(offsetY, -maxOffsetY, maxOffsetY),
    rotatedWidth,
    rotatedHeight,
  };
}

function decodeImage(
  file: File,
  errorCode: PhotoProcessingErrorCode,
): Promise<{ image: HTMLImageElement; revoke: () => void }> {
  const url = URL.createObjectURL(file);

  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () =>
      resolve({
        image,
        revoke: () => URL.revokeObjectURL(url),
      });

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new PhotoProcessingError(errorCode));
    };

    image.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, type, quality);
  });
}

async function encodeJpeg(
  canvas: HTMLCanvasElement,
): Promise<Blob | null> {
  for (const quality of JPEG_QUALITY_STEPS) {
    const blob = await canvasToBlob(
      canvas,
      "image/jpeg",
      quality,
    );
    if (blob && blob.size > 0 && blob.size <= MAX_PHOTO_SIZE) {
      return blob;
    }
  }
  return null;
}

function buildOutputFileName(
  originalName: string,
  mimeType: string,
): string {
  const extension = mimeType === "image/png" ? ".png" : ".jpg";
  const stem = originalName
    .replace(/\.[^.]+$/, "")
    .replace(/[^\w-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return `${stem || "profile-photo"}${extension}`;
}

async function assertReadable(file: File): Promise<void> {
  try {
    const { image, revoke } = await decodeImage(file, "readable");
    const readable = image.naturalWidth > 0 && image.naturalHeight > 0;
    revoke();
    if (!readable) throw new PhotoProcessingError("readable");
  } catch (error) {
    if (error instanceof PhotoProcessingError) throw error;
    throw new PhotoProcessingError("readable");
  }
}

/**
 * Maps the visible crop square back to source-image coordinates.
 * Pure geometry: shared with the editor so the rendered preview and
 * the generated image always match.
 */
export function computeSourceRect(
  natural: NaturalSize,
  crop: PhotoCropGeometry,
): SourceRect {
  const metrics = computeCropMetrics(
    natural,
    crop.rotation,
    crop.zoom,
    crop.offsetX,
    crop.offsetY,
    crop.boxSize,
  );

  const cropSide = Math.min(
    crop.boxSize / metrics.scale,
    metrics.rotatedWidth,
    metrics.rotatedHeight,
  );

  const sourceXInRotated =
    (metrics.rotatedWidth * metrics.scale - crop.boxSize) / 2 -
    metrics.offsetX;
  const sourceYInRotated =
    (metrics.rotatedHeight * metrics.scale - crop.boxSize) / 2 -
    metrics.offsetY;

  const centeredRotatedX =
    sourceXInRotated / metrics.scale +
    cropSide / 2 -
    metrics.rotatedWidth / 2;
  const centeredRotatedY =
    sourceYInRotated / metrics.scale +
    cropSide / 2 -
    metrics.rotatedHeight / 2;

  const radians = (crop.rotation * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  const centeredSourceX =
    centeredRotatedX * cos + centeredRotatedY * sin;
  const centeredSourceY =
    -centeredRotatedX * sin + centeredRotatedY * cos;

  const sourceX = clamp(
    centeredSourceX + natural.width / 2 - cropSide / 2,
    0,
    Math.max(0, natural.width - cropSide),
  );
  const sourceY = clamp(
    centeredSourceY + natural.height / 2 - cropSide / 2,
    0,
    Math.max(0, natural.height - cropSide),
  );

  const outputSize = Math.max(
    1,
    Math.min(PROFILE_PHOTO_OUTPUT_MAX, Math.max(1, Math.round(cropSide))),
  );

  return {
    x: sourceX,
    y: sourceY,
    size: cropSide,
    outputSize,
    metrics,
  };
}

/**
 * Crops, rotates and compresses the original file into a new
 * profile-photo File. The original file is never uploaded directly.
 */
export async function processProfilePhoto(
  source: File,
  crop: PhotoCropGeometry,
  onPhase?: (phase: PhotoProcessPhase) => void,
): Promise<File> {
  if (!source || source.size <= 0) {
    throw new PhotoProcessingError("empty");
  }

  onPhase?.("processing");

  const decoded = await decodeImage(source, "decode");

  try {
    const natural: NaturalSize = {
      width: decoded.image.naturalWidth,
      height: decoded.image.naturalHeight,
    };

    if (!natural.width || !natural.height) {
      throw new PhotoProcessingError("decode");
    }

    const rect = computeSourceRect(natural, crop);
    const cropSide = rect.size;
    const outputSize = rect.outputSize;
    const radians = (crop.rotation * Math.PI) / 180;

    const canvas = document.createElement("canvas");
    canvas.width = outputSize;
    canvas.height = outputSize;

    const context = canvas.getContext("2d");
    if (!context) throw new PhotoProcessingError("render");

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.translate(outputSize / 2, outputSize / 2);
    context.rotate(radians);
    context.drawImage(
      decoded.image,
      rect.x,
      rect.y,
      cropSide,
      cropSide,
      -outputSize / 2,
      -outputSize / 2,
      outputSize,
      outputSize,
    );

    onPhase?.("compressing");

    const sourceIsPng =
      source.type === "image/png" || /\.png$/i.test(source.name);

    let blob: Blob | null = null;
    let mimeType: string;

    if (sourceIsPng) {
      // PNG keeps transparency; it is only re-encoded when it
      // exceeds the accepted upload limit.
      blob = await canvasToBlob(canvas, "image/png");
      mimeType = "image/png";

      if (blob && blob.size > MAX_PHOTO_SIZE) {
        const opaque = document.createElement("canvas");
        opaque.width = outputSize;
        opaque.height = outputSize;
        const opaqueContext = opaque.getContext("2d");
        if (!opaqueContext) throw new PhotoProcessingError("render");
        opaqueContext.fillStyle = "#ffffff";
        opaqueContext.fillRect(0, 0, outputSize, outputSize);
        opaqueContext.drawImage(canvas, 0, 0);
        blob = await encodeJpeg(opaque);
        mimeType = "image/jpeg";
      }
    } else {
      mimeType = "image/jpeg";
      blob = await encodeJpeg(canvas);
    }

    if (!blob || blob.size <= 0) {
      throw new PhotoProcessingError("empty");
    }

    if (blob.size > MAX_PHOTO_SIZE) {
      throw new PhotoProcessingError("tooLarge");
    }

    if (!ALLOWED_PHOTO_CONTENT_TYPES.includes(mimeType)) {
      throw new PhotoProcessingError("render");
    }

    const file = new File([blob], buildOutputFileName(source.name, mimeType), {
      type: mimeType,
      lastModified: Date.now(),
    });

    await assertReadable(file);

    return file;
  } finally {
    decoded.revoke();
  }
}
