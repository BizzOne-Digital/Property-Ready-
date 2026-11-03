import { NextResponse } from "next/server";
import { revokeSession, SESSION_COOKIE, tokenFromRequest } from "@/lib/auth";
import { handle } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";

export const runtime = "nodejs";

export const POST = handle(async (req: Request) => {
  assertSameOrigin(req);
  await revokeSession(tokenFromRequest(req));
  const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  return res;
});
