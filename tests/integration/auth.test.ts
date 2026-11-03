import { describe, expect, it } from "vitest";
import { createAdmin, loginCookie, req, withTestDb } from "./helpers";

withTestDb();

const login = async (body: unknown, ip?: string) => {
  const { POST } = await import("@/app/api/admin/login/route");
  return POST(req("/api/admin/login", { method: "POST", body, ip }));
};
const quotes = async (cookie?: string) => {
  const { GET } = await import("@/app/api/admin/quotes/route");
  return GET(req("/api/admin/quotes", { cookie }));
};

describe("admin authentication", () => {
  it("logs in with valid credentials and sets a secure session cookie", async () => {
    const { email, password } = await createAdmin();
    const res = await login({ email, password });
    expect(res.status).toBe(200);
    const cookie = res.headers.get("set-cookie") ?? "";
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=strict/i);
    // Only a hash of the token is stored.
    const { AdminSession } = await import("@/models/AdminSession");
    const raw = decodeURIComponent(cookie.split(";")[0].split("=")[1]);
    const stored = await AdminSession.findOne().lean();
    expect(stored?.tokenHash).not.toBe(raw);
    expect(stored?.tokenHash).toHaveLength(64);
  });

  it("rejects an incorrect password and an unknown email identically", async () => {
    await createAdmin();
    const a = await login({ email: "owner@example.com", password: "wrong password!" });
    const b = await login({ email: "nobody@example.com", password: "wrong password!" });
    expect(a.status).toBe(401);
    expect(b.status).toBe(401);
    expect(await a.json()).toEqual(await b.json());
  });

  it("denies anonymous access to protected endpoints", async () => {
    expect((await quotes()).status).toBe(401);
    expect((await quotes("prs_admin=forged-token")).status).toBe(401);
  });

  it("rejects expired sessions", async () => {
    await createAdmin();
    const cookie = await loginCookie();
    const { AdminSession } = await import("@/models/AdminSession");
    await AdminSession.updateMany({}, { $set: { expiresAt: new Date(Date.now() - 1000) } });
    expect((await quotes(cookie)).status).toBe(401);
  });

  it("rejects revoked sessions and revokes on logout", async () => {
    await createAdmin();
    const cookie = await loginCookie();
    expect((await quotes(cookie)).status).toBe(200);
    const { POST } = await import("@/app/api/admin/logout/route");
    const out = await POST(req("/api/admin/logout", { method: "POST", cookie, body: {} }));
    expect(out.status).toBe(200);
    expect(out.headers.get("set-cookie")).toMatch(/Max-Age=0/i);
    expect((await quotes(cookie)).status).toBe(401);
  });

  it("revokes other sessions when the password changes", async () => {
    await createAdmin();
    const a = await loginCookie();
    const b = await loginCookie();
    const { PATCH } = await import("@/app/api/admin/account/route");
    const res = await PATCH(req("/api/admin/account", { method: "PATCH", cookie: a, body: { currentPassword: "correct horse battery staple", newPassword: "an even longer new passphrase" } }));
    expect(res.status).toBe(200);
    expect((await quotes(a)).status).toBe(200);
    expect((await quotes(b)).status).toBe(401);
  });

  it("rate limits repeated failed logins for an account", async () => {
    await createAdmin();
    const statuses: number[] = [];
    for (let i = 0; i < 7; i++) statuses.push((await login({ email: "owner@example.com", password: "nope nope nope" }, `198.51.100.${i}`)).status);
    expect(statuses.slice(0, 5).every((s) => s === 401)).toBe(true);
    expect(statuses.at(-1)).toBe(429);
  });

  it("rejects cross-origin login attempts", async () => {
    await createAdmin();
    const { POST } = await import("@/app/api/admin/login/route");
    const res = await POST(req("/api/admin/login", { method: "POST", origin: "https://evil.example", body: { email: "owner@example.com", password: "correct horse battery staple" } }));
    expect(res.status).toBe(403);
  });

  it("rejects unexpected properties in the login body", async () => {
    const res = await login({ email: "owner@example.com", password: "x", role: "admin" });
    expect(res.status).toBe(422);
  });
});
