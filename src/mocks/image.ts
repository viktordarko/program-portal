/**
 * Profile-picture uploads stay in the browser. The original server pushed the file to
 * Cloudinary and answered with a transformed URL; the mock answers with a data URL instead,
 * shrunk so that the profile record it ends up in stays well inside localStorage's quota.
 */
const MAX_EDGE = 512;
const MAX_BYTES = 700 * 1024;

const bytesToBase64 = (bytes: Uint8Array): string => {
  let binary = "";
  const CHUNK = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += CHUNK) {
    binary += String.fromCodePoint(...bytes.subarray(offset, offset + CHUNK));
  }
  return btoa(binary);
};

/** Shrinks to MAX_EDGE on the long side where the browser offers a canvas; `null` elsewhere. */
const downscale = async (file: Blob): Promise<Blob | null> => {
  if (!("createImageBitmap" in globalThis) || !("OffscreenCanvas" in globalThis)) return null;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const type = file.type === "image/png" ? "image/png" : "image/jpeg";
    return await canvas.convertToBlob({ type, quality: 0.82 });
  } catch {
    return null;
  }
};

/** `null` when even the shrunk image is too large to keep. */
export const fileToDataUrl = async (file: Blob): Promise<string | null> => {
  const blob = (await downscale(file)) ?? file;
  if (blob.size > MAX_BYTES) return null;
  const bytes = new Uint8Array(await blob.arrayBuffer());
  return `data:${blob.type || "application/octet-stream"};base64,${bytesToBase64(bytes)}`;
};
