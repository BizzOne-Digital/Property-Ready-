import "server-only";
import { z } from "zod";

// 4 MB leaves headroom for multipart overhead under Vercel's 4.5 MB request-body ceiling.
const VERCEL_SAFE_MAX = 4 * 1024 * 1024;
const APP_MAX = 8 * 1024 * 1024;

const schema = z.object({
  MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\//).optional(),
  APP_URL: z.string().url().optional(),
  UPLOAD_MAX_BYTES: z.coerce.number().int().positive().max(APP_MAX).optional(),
  VERCEL: z.string().optional(),
  NODE_ENV: z.string().optional(),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  // Never print values, only the names of misconfigured variables.
  throw new Error(`Invalid environment configuration: ${parsed.error.issues.map((i) => i.path.join(".")).join(", ")}`);
}
const env = parsed.data;

export const mongoUri = env.MONGODB_URI;
export const appUrl = env.APP_URL?.replace(/\/$/, "");
export const isProduction = env.NODE_ENV === "production";

/** Effective upload limit: never above 4 MB on Vercel Functions, up to 8 MB elsewhere. */
export function uploadMaxBytes(): number {
  const requested = Number(process.env.UPLOAD_MAX_BYTES) || (process.env.VERCEL ? VERCEL_SAFE_MAX : APP_MAX);
  const ceiling = process.env.VERCEL ? VERCEL_SAFE_MAX : APP_MAX;
  return Math.min(requested, ceiling);
}
