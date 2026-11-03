import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach } from "vitest";

export const ORIGIN = "http://localhost:3000";

/** Isolated in-memory MongoDB per test file. Never touches a real database. */
export function withTestDb() {
  let mongo: MongoMemoryServer;
  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri("prs-test");
    const { connectDb } = await import("@/lib/db");
    await connectDb();
    await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
  });
  beforeEach(async () => {
    await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
  });
  afterAll(async () => {
    await mongoose.disconnect();
    await mongo?.stop();
  });
}

type ReqInit = { method?: string; body?: unknown; form?: FormData; cookie?: string; origin?: string | null; ip?: string };

export function req(path: string, { method = "GET", body, form, cookie, origin = ORIGIN, ip = "203.0.113.7" }: ReqInit = {}) {
  const headers = new Headers({ host: "localhost:3000", "x-forwarded-for": ip });
  if (origin) headers.set("origin", origin);
  if (cookie) headers.set("cookie", cookie);
  if (body !== undefined) headers.set("content-type", "application/json");
  return new Request(`${ORIGIN}${path}`, { method, headers, body: form ?? (body !== undefined ? JSON.stringify(body) : undefined) });
}

export const params = <T extends Record<string, string>>(p: T) => ({ params: Promise.resolve(p) });

export async function createAdmin(email = "owner@example.com", password = "correct horse battery staple") {
  const { hashPassword } = await import("@/lib/auth");
  const { Admin } = await import("@/models/Admin");
  const admin = await Admin.create({ email, passwordHash: await hashPassword(password) });
  return { admin, email, password };
}

/** Logs in through the real route and returns the Cookie header value. */
export async function loginCookie(email = "owner@example.com", password = "correct horse battery staple") {
  const { POST } = await import("@/app/api/admin/login/route");
  const res = await POST(req("/api/admin/login", { method: "POST", body: { email, password } }));
  const set = res.headers.get("set-cookie") ?? "";
  return set.split(";")[0];
}

// Minimal genuine image files (magic numbers are what the server inspects).
export const images = {
  png: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64"),
  gif: Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64"),
  webp: Buffer.from("UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==", "base64"),
  jpeg: Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]), Buffer.from("JFIF\0\x01\x01\0\0\x01\0\x01\0\0", "binary"), Buffer.alloc(64), Buffer.from([0xff, 0xd9])]),
};

export function imageForm(bytes: Buffer, folder = "gallery", name = "photo.png", type = "image/png") {
  const fd = new FormData();
  fd.append("file", new File([new Uint8Array(bytes)], name, { type }));
  fd.append("folder", folder);
  return fd;
}
