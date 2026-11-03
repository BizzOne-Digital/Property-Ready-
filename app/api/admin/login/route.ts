import { NextResponse } from "next/server";
import { authenticate, createSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { HttpError, handle, readJson } from "@/lib/http";
import { assertSameOrigin, clientIp, rateLimit, resetRateLimit } from "@/lib/security";
import { loginSchema } from "@/lib/validation";

export const runtime = "nodejs";

export const POST = handle(async (req: Request) => {
  assertSameOrigin(req);
  const { email, password } = await readJson(req, loginSchema, 2_048);
  await connectDb();
  // Limit per IP and per account so neither spraying nor targeted guessing scales.
  await rateLimit("login-ip", clientIp(req), 10, 60 * 15);
  await rateLimit("login-email", email, 5, 60 * 15);

  const admin = await authenticate(email, password);
  if (!admin) throw new HttpError(401, "Email or password is incorrect.");
  await resetRateLimit("login-email", email);

  const { token, expiresAt } = await createSession(admin.id);
  const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
  return res;
});
