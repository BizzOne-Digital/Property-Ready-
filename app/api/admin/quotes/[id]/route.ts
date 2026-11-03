import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { HttpError, handle, json, readJson } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";
import { idParam, quoteStatusSchema } from "@/lib/validation";
import { QuoteRequest } from "@/models/QuoteRequest";

export const runtime = "nodejs";

export const PATCH = handle(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  assertSameOrigin(req);
  const id = idParam.safeParse((await ctx.params).id);
  if (!id.success) throw new HttpError(404, "Not found.");
  await connectDb();
  await requireAdmin(req);
  const { status } = await readJson(req, quoteStatusSchema, 256);
  const doc = await QuoteRequest.findByIdAndUpdate(id.data, { $set: { status } }, { returnDocument: "after", runValidators: true }).lean();
  if (!doc) throw new HttpError(404, "Not found.");
  revalidatePath("/admin");
  return json({ ok: true, status: doc.status });
});
