import exifr from "exifr";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024; // 10 MB raw upload limit

export interface PreparedDisasterImage {
  analysisBase64: string;
  analysisMimeType: "image/jpeg" | "image/png" | "image/webp";
  previewDataUrl: string;
  fileName: string;
  exifGps: { lat: number; lng: number } | null;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return "Please upload a JPEG, PNG, or WebP image file.";
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    return "Image file must be 10 MB or smaller.";
  }
  return null;
}

export async function extractReliableExifGps(
  file: File
): Promise<{ lat: number; lng: number } | null> {
  try {
    const gps = await exifr.gps(file);
    if (
      gps &&
      typeof gps.latitude === "number" &&
      typeof gps.longitude === "number" &&
      Number.isFinite(gps.latitude) &&
      Number.isFinite(gps.longitude) &&
      Math.abs(gps.latitude) <= 90 &&
      Math.abs(gps.longitude) <= 180 &&
      !(gps.latitude === 0 && gps.longitude === 0)
    ) {
      return {
        lat: Number(gps.latitude.toFixed(6)),
        lng: Number(gps.longitude.toFixed(6)),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function loadImageElement(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Unable to decode image file."));
    img.src = objectUrl;
  });
}

function resizeToJpegDataUrl(
  img: HTMLImageElement,
  maxDimension: number,
  quality: number
): string {
  const scale = Math.min(
    1,
    maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
  );
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas context unavailable for image preparation.");
  }
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", quality);
}

export async function prepareDisasterImage(
  file: File
): Promise<PreparedDisasterImage> {
  const exifGps = await extractReliableExifGps(file);
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImageElement(objectUrl);
    // High-clarity image for Gemini vision analysis (<= 1024px)
    const analysisDataUrl = resizeToJpegDataUrl(img, 1024, 0.85);
    const analysisBase64 = analysisDataUrl.split(",")[1] ?? "";

    // Compact thumbnail for safe localStorage report history (<= 560px)
    const previewDataUrl = resizeToJpegDataUrl(img, 560, 0.72);

    return {
      analysisBase64,
      analysisMimeType: "image/jpeg",
      previewDataUrl,
      fileName: file.name,
      exifGps,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
