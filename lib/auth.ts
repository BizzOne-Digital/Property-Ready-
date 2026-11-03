import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { hash as argonHash, verify as argonVerify } from "@node-rs/argon2";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectDb } from "./db";
import { HttpError } from "./http";
import { Admin } from "@/models/Admin";
import { AdminSession } from "@/models/AdminSession";

export const SESSION_COOKIE = process.env.NODE_ENV === "production" ? "__Host-prs_admin" : "prs_admin";
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

// Argon2id (algorithm 2) at OWASP-recommended minimums.
const ARGON = { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;
export const hashPassword = (pw: string) => argonHash(pw, ARGON);
export const verifyPassword = (hash: string, pw: string) => argonVerify(hash, pw).catch(() => false);

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
// Unknown-email logins still pay the hashing cost so timing does not reveal valid emails.
let dummyHash: Promise<string> | undefined;

export type AdminIdentity = { id: string; email: string; name: string };

export async function authenticate(email: string, password: string): Promise<AdminIdentity | null> {
  await connectDb();
  const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
  if (!admin) {
    dummyHash ??= hashPassword(randomBytes(16).toString("hex"));
    await verifyPassword(await dummyHash, password);
    return null;
  }
  if (!(await verifyPassword(admin.passwordHash, password))) return null;
  admin.lastLoginAt = new Date();
  await admin.save();
  return { id: String(admin._id), email: admin.email, name: admin.name ?? "Administrator" };
}

/** Creates a session. Only the SHA-256 of the random token is stored; the raw token goes in the cookie. */
export async function createSession(adminId: string): Promise<{ token: string; expiresAt: Date }> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
  await AdminSession.create({ tokenHash: sha256(token), admin: adminId, expiresAt });
  return { token, expiresAt };
}

export const sessionCookieOptions = (expiresAt: Date) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  expires: expiresAt,
});

export async function revokeSession(token: string | undefined) {
  if (!token) return;
  await connectDb();
  await AdminSession.updateOne({ tokenHash: sha256(token) }, { $set: { revokedAt: new Date() } });
}

export async function revokeOtherSessions(adminId: string, keepToken: string) {
  await AdminSession.updateMany(
    { admin: adminId, revokedAt: { $exists: false }, tokenHash: { $ne: sha256(keepToken) } },
    { $set: { revokedAt: new Date() } },
  );
}

/** Validates a raw token against the database; expired and revoked sessions are rejected. */
export async function adminFromToken(token: string | undefined): Promise<AdminIdentity | null> {
  if (!token || token.length > 100) return null;
  await connectDb();
  const session = await AdminSession.findOne({
    tokenHash: sha256(token),
    revokedAt: { $exists: false },
    expiresAt: { $gt: new Date() },
  }).lean();
  if (!session) return null;
  const admin = await Admin.findById(session.admin).lean();
  if (!admin) return null;
  return { id: String(admin._id), email: admin.email, name: admin.name ?? "Administrator" };
}

export function tokenFromRequest(req: Request): string | undefined {
  for (const part of (req.headers.get("cookie") ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === SESSION_COOKIE) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

/** Route Handler guard. Every protected API calls this; client-supplied roles are never trusted. */
export async function requireAdmin(req: Request): Promise<AdminIdentity & { token: string }> {
  const token = tokenFromRequest(req);
  const admin = await adminFromToken(token);
  if (!admin || !token) throw new HttpError(401, "Please sign in to continue.");
  return { ...admin, token };
}

/** Server Component guard for admin pages. */
export async function requireAdminPage(): Promise<AdminIdentity> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const admin = await adminFromToken(token).catch(() => null);
  if (!admin) redirect("/admin/login");
  return admin;
}
