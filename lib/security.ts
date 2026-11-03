import "server-only";
import { createHash } from "node:crypto";
import { HttpError } from "./http";
import { RateLimit } from "@/models/RateLimit";

/**
 * CSRF defence for state-changing requests: Origin (or Referer) must match this site.
 * Together with SameSite=Strict session cookies this rejects cross-site posts and fetches.
 */
export function assertSameOrigin(req: Request) {
  const allowed = new Set<string>();
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (host) allowed.add(host.toLowerCase());
  if (process.env.APP_URL) allowed.add(new URL(process.env.APP_URL).host.toLowerCase());
  const source = req.headers.get("origin") ?? req.headers.get("referer");
  let originHost = "";
  try {
    originHost = source ? new URL(source).host.toLowerCase() : "";
  } catch {
    originHost = "";
  }
  if (!originHost || !allowed.has(originHost)) throw new HttpError(403, "Request origin could not be verified.");
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}

const digest = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 32);

/** Fixed-window limiter persisted in MongoDB so it holds across serverless instances. Identities are hashed. */
export async function rateLimit(bucket: string, identity: string, limit: number, windowSeconds: number) {
  const now = new Date();
  const key = `${bucket}:${digest(identity)}`;
  const doc = await RateLimit.findOneAndUpdate({ key, expiresAt: { $gt: now } }, { $inc: { count: 1 } }, { returnDocument: "after" }).lean();
  if (doc) {
    if (doc.count > limit) throw new HttpError(429, "Too many attempts. Please wait a few minutes and try again.");
    return;
  }
  // No live window: start one. Upsert on the unique key resolves concurrent first requests.
  await RateLimit.findOneAndUpdate(
    { key },
    { $set: { count: 1, expiresAt: new Date(now.getTime() + windowSeconds * 1000) } },
    { upsert: true },
  );
}

export async function resetRateLimit(bucket: string, identity: string) {
  await RateLimit.deleteOne({ key: `${bucket}:${digest(identity)}` });
}
