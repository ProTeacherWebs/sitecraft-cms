import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import type { MediaAsset } from "@/types/sitecraft";

// Отключаем внутренний файловый кэш libvips/sharp, чтобы на Windows не возникал EBUSY при удалении файла
sharp.cache(false);

export const UPLOADS_DIR = path.resolve(process.cwd(), "public", "uploads");
export const MAX_MEDIA_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
  "image/avif",
]);

export function ensureUploadsDir(): void {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function isSafeFilename(filename: string): boolean {
  if (!filename || filename.length > 200) return false;
  if (filename.includes("..") || filename.includes("/") || filename.includes("\\")) {
    return false;
  }
  return /^[a-zA-Z0-9._-]+$/.test(filename);
}

function slugifyBaseName(originalName: string): string {
  const withoutExt = originalName.replace(/\.[^.]+$/, "");
  const slug = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return slug || "image";
}

function getContentType(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".avif")) return "image/avif";
  if (lower.endsWith(".svg")) return "image/svg+xml";
  return "application/octet-stream";
}

export async function saveUploadedImage(
  buffer: Buffer,
  originalName: string,
  mimeType: string,
): Promise<MediaAsset> {
  if (!ALLOWED_IMAGE_TYPES.has(mimeType.toLowerCase())) {
    throw new Error("UNSUPPORTED_TYPE");
  }
  if (buffer.length === 0) {
    throw new Error("EMPTY_FILE");
  }
  if (buffer.length > MAX_MEDIA_SIZE_BYTES) {
    throw new Error("FILE_TOO_LARGE");
  }

  ensureUploadsDir();
  const converted = await sharp(buffer)
    .rotate()
    .resize({
      width: 1600,
      height: 1600,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });

  const filename = `${Date.now()}-${slugifyBaseName(originalName)}.webp`;
  const targetPath = path.join(UPLOADS_DIR, filename);
  fs.writeFileSync(targetPath, converted.data);

  return {
    filename,
    url: `/api/media/file/${filename}`,
    sizeBytes: converted.data.length,
    width: converted.info.width,
    height: converted.info.height,
    createdAt: new Date().toISOString(),
  };
}

export async function listUploadedMedia(): Promise<MediaAsset[]> {
  ensureUploadsDir();
  const entries = fs.readdirSync(UPLOADS_DIR, { withFileTypes: true });
  const files: Array<{ asset: MediaAsset; mtimeMs: number }> = [];

  for (const entry of entries) {
    if (!entry.isFile() || !isSafeFilename(entry.name)) continue;
    const lower = entry.name.toLowerCase();
    if (!/\.(webp|png|jpg|jpeg|gif|avif)$/.test(lower)) continue;

    const fullPath = path.join(UPLOADS_DIR, entry.name);
    const stat = fs.statSync(fullPath);
    let width: number | undefined;
    let height: number | undefined;
    try {
      const meta = await sharp(fullPath).metadata();
      width = meta.width;
      height = meta.height;
    } catch {
      width = undefined;
      height = undefined;
    }

    files.push({
      mtimeMs: stat.mtimeMs,
      asset: {
        filename: entry.name,
        url: `/api/media/file/${entry.name}`,
        sizeBytes: stat.size,
        width,
        height,
        createdAt: stat.mtime.toISOString(),
      },
    });
  }

  files.sort((a, b) => b.mtimeMs - a.mtimeMs);
  return files.map((f) => f.asset);
}

export function deleteUploadedMedia(filename: string): boolean {
  if (!isSafeFilename(filename)) return false;
  const fullPath = path.join(UPLOADS_DIR, filename);
  if (!fs.existsSync(fullPath)) return false;
  fs.unlinkSync(fullPath);
  return true;
}

export function readUploadedMedia(
  filename: string,
): { buffer: Buffer; contentType: string } | null {
  if (!isSafeFilename(filename)) return null;
  const fullPath = path.join(UPLOADS_DIR, filename);
  if (!fs.existsSync(fullPath)) return null;
  return {
    buffer: fs.readFileSync(fullPath),
    contentType: getContentType(filename),
  };
}
