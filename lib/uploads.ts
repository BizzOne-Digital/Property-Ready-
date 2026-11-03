import "server-only";
import { randomBytes } from "node:crypto";
import { fileTypeFromBuffer } from "file-type";
import { HttpError } from "./http";
import { UPLOAD_URL_RE } from "./validation";
import { StoredUpload, UPLOAD_FOLDERS, type UploadFolder } from "@/models/StoredUpload";
import { UploadCleanup } from "@/models/UploadCleanup";
import { GalleryItem } from "@/models/GalleryItem";
import { Service } from "@/models/Service";
import { SiteImage } from "@/models/SiteImage";

export const ALLOWED_MIME = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" } as const;
export const FILENAME_RE = /^\d{13}-[a-f0-9]{16}\.(jpg|png|webp|gif)$/;

export const isUploadFolder = (v: unknown): v is UploadFolder => typeof v === "string" && (UPLOAD_FOLDERS as readonly string[]).includes(v);

/** Validates the real bytes (magic numbers), never the browser-supplied type or name. */
export async function inspectImage(bytes: Buffer): Promise<{ mime: keyof typeof ALLOWED_MIME; ext: string }> {
  const detected = await fileTypeFromBuffer(bytes);
  if (!detected || !(detected.mime in ALLOWED_MIME)) throw new HttpError(415, "Only JPEG, PNG, WebP or GIF images are accepted.");
  const mime = detected.mime as keyof typeof ALLOWED_MIME;
  return { mime, ext: ALLOWED_MIME[mime] };
}

export const newFilename = (ext: string) => `${Date.now()}-${randomBytes(8).toString("hex")}.${ext}`;

/** Stores the binary in MongoDB and returns its public URL. Retries once on an (astronomically unlikely) name collision. */
export async function storeImage(folder: UploadFolder, bytes: Buffer): Promise<string> {
  const { mime, ext } = await inspectImage(bytes);
  for (let attempt = 0; attempt < 3; attempt++) {
    const filename = newFilename(ext);
    try {
      await StoredUpload.create({ folder, filename, mimeType: mime, size: bytes.length, data: bytes });
      return `/api/uploads/${folder}/${filename}`;
    } catch (err) {
      if ((err as { code?: number }).code !== 11000) throw err;
    }
  }
  throw new HttpError(500, "Could not save the image. Please try again.");
}

export function parseUploadUrl(url: string | null | undefined): { folder: UploadFolder; filename: string } | null {
  if (!url || !UPLOAD_URL_RE.test(url)) return null;
  const [, , , folder, filename] = url.split("/");
  return isUploadFolder(folder) && FILENAME_RE.test(filename) ? { folder, filename } : null;
}

/** True if any content document still points at this URL. */
export async function isUploadReferenced(url: string): Promise<boolean> {
  const checks = await Promise.all([
    GalleryItem.exists({ $or: [{ beforeImage: url }, { afterImage: url }] }),
    Service.exists({ image: url }),
    SiteImage.exists({ image: url }),
  ]);
  return checks.some(Boolean);
}

/**
 * Call only AFTER the parent document has been saved with its new value.
 * Deletes the old upload if nothing references it; failures are queued for cleanup, never thrown.
 */
export async function releaseUpload(oldUrl: string | null | undefined, newUrl?: string | null): Promise<"deleted" | "kept" | "queued" | "skipped"> {
  if (!oldUrl || oldUrl === newUrl) return "skipped";
  const parsed = parseUploadUrl(oldUrl);
  if (!parsed) return "skipped"; // external/default imagery is not ours to delete
  try {
    if (await isUploadReferenced(oldUrl)) return "kept";
    await StoredUpload.deleteOne(parsed);
    return "deleted";
  } catch (err) {
    const reason = err instanceof Error ? err.name : "unknown";
    await UploadCleanup.updateOne({ url: oldUrl }, { $set: { reason } }, { upsert: true }).catch(() => undefined);
    return "queued";
  }
}

/** Release every image field that changed between the stored and the saved document. */
export async function releaseChangedImages<T extends Record<string, unknown>>(before: T | null, after: T | null, fields: (keyof T)[]) {
  for (const f of fields) {
    await releaseUpload(before?.[f] as string | undefined, after?.[f] as string | undefined);
  }
}
