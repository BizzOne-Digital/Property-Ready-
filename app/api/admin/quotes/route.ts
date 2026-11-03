import { listQuotes } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { handle, json } from "@/lib/http";

export const runtime = "nodejs";

export const GET = handle(async (req: Request) => {
  await connectDb();
  await requireAdmin(req);
  const sp = new URL(req.url).searchParams;
  return json({ ok: true, ...(await listQuotes({ status: sp.get("status"), q: sp.get("q"), page: Number(sp.get("page")) || 1 })) });
});
