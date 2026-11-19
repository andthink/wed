import imageCompression, {
  type Options as CompressionOptions,
} from "browser-image-compression";

export const MAX_INPUT_SIZE = 50 * 1024 * 1024;
export const MAX_COMPRESSED_SIZE = 4.8 * 1024 * 1024;

const ACCEPTED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

const PRIMARY_OPTIONS: CompressionOptions = {
  maxWidthOrHeight: 2560,
  maxSizeMB: 2.5,
  initialQuality: 0.85,
  fileType: "image/jpeg",
  useWebWorker: true,
};

const SECONDARY_OPTIONS: CompressionOptions = {
  ...PRIMARY_OPTIONS,
  maxWidthOrHeight: 2048,
  initialQuality: 0.75,
};

export function isSupportedPhoto(file: File): boolean {
  return ACCEPTED_IMAGE_TYPES.has(file.type.toLowerCase()) || /\.(heic|heif)$/i.test(file.name);
}

const looksLikeHeic = (file: File): boolean =>
  /\.(heic|heif)$/i.test(file.name) ||
  file.type.toLowerCase() === "image/heic" ||
  file.type.toLowerCase() === "image/heif";

const convertHeic = async (file: File): Promise<File> => {
  const { default: heic2any } = await import("heic2any");
  const converted = await heic2any({
    blob: file,
    toType: "image/jpeg",
    quality: 0.95,
  });
  const blob = Array.isArray(converted) ? converted[0] : converted;

  if (!blob) throw new Error("Impossibile convertire la foto HEIC.");

  return new File([blob], file.name.replace(/\.(heic|heif)$/i, ".jpg"), {
    type: "image/jpeg",
    lastModified: file.lastModified,
  });
};

export async function compressPhoto(file: File): Promise<File> {
  let source = file;
  let compressed: File;

  try {
    compressed = await imageCompression(source, PRIMARY_OPTIONS);
  } catch (error) {
    if (!looksLikeHeic(file)) throw error;
    source = await convertHeic(file);
    compressed = await imageCompression(source, PRIMARY_OPTIONS);
  }

  if (compressed.size < MAX_COMPRESSED_SIZE) return compressed;

  compressed = await imageCompression(source, SECONDARY_OPTIONS);
  if (compressed.size >= MAX_COMPRESSED_SIZE) {
    throw new Error("La foto è ancora troppo pesante dopo l'ottimizzazione.");
  }

  return compressed;
}
