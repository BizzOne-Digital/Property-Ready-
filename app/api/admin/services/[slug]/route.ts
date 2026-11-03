import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { HttpError, handle, json, readJson } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";
import { releaseUpload } from "@/lib/uploads";
import { serviceSlug, serviceUpdateSchema } from "@/lib/validation";
import { Service } from "@/models/Service";

export const runtime = "nodejs";

export const PATCH = handle(async (req: Request, ctx: { params: Promise<{ slug: string }> }) => {
  assertSameOrigin(req);
  const slug = serviceSlug.safeParse((await ctx.params).slug);
  if (!slug.success) throw new HttpError(404, "Not found."); // only developer-defined services exist
  await connectDb();
  await requireAdmin(req);
  const data = await readJson(req, serviceUpdateSchema, 4_096);
  const before = await Service.findOne({ slug: slug.data }).lean();
  const after = await Service.findOneAndUpdate({ slug: slug.data }, { $set: data }, { returnDocument: "after", upsert: true, runValidators: true }).lean();
  if ("image" in data) await releaseUpload(before?.image, after?.image);
  revalidatePath("/", "layout");
  return json({ ok: true });
});
