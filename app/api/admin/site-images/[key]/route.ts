import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { HttpError, handle, json, readJson } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";
import { releaseUpload } from "@/lib/uploads";
import { siteImageKey, siteImageSchema } from "@/lib/validation";
import { SiteImage } from "@/models/SiteImage";

export const runtime = "nodejs";

export const PATCH = handle(async (req: Request, ctx: { params: Promise<{ key: string }> }) => {
  assertSameOrigin(req);
  const key = siteImageKey.safeParse((await ctx.params).key);
  if (!key.success) throw new HttpError(404, "Not found.");
  await connectDb();
  await requireAdmin(req);
  const { image } = await readJson(req, siteImageSchema, 1_024);
  const before = await SiteImage.findOne({ key: key.data }).lean();
  await SiteImage.updateOne({ key: key.data }, { $set: { image } }, { upsert: true, runValidators: true });
  await releaseUpload(before?.image, image);
  revalidatePath("/", "layout");
  return json({ ok: true });
});
