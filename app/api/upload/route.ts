import { requireAdmin } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { uploadMaxBytes } from "@/lib/env";
import { HttpError, handle, json } from "@/lib/http";
import { assertSameOrigin, rateLimit } from "@/lib/security";
import { isUploadFolder, storeImage } from "@/lib/uploads";

export const runtime = "nodejs";

const mb = (n: number) => `${(n / 1024 / 1024).toFixed(n % (1024 * 1024) ? 1 : 0)} MB`;

export const POST = handle(async (req: Request) => {
  assertSameOrigin(req);
  await connectDb();
  const admin = await requireAdmin(req);
  await rateLimit("upload", admin.id, 60, 600);

  const max = uploadMaxBytes();
  const tooLarge = new HttpError(413, `Images must be ${mb(max)} or smaller.`);
  // Reject early from the header, then re-check the real size below.
  const declared = Number(req.headers.get("content-length") || 0);
  if (declared > max + 64 * 1024) throw tooLarge;

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    throw new HttpError(400, "The upload was malformed. Please choose the file again.");
  }
  const file = form.get("file");
  const folder = form.get("folder");
  if (!isUploadFolder(folder)) throw new HttpError(400, "Invalid upload folder.");
  if (!(file instanceof File) || file.size === 0) throw new HttpError(400, "Please choose an image to upload.");
  if (file.size > max) throw tooLarge;

  const url = await storeImage(folder, Buffer.from(await file.arrayBuffer()));
  return json({ ok: true, url }, 201);
});
