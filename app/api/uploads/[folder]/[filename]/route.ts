import { connectDb } from "@/lib/db";
import { FILENAME_RE, isUploadFolder } from "@/lib/uploads";
import { StoredUpload } from "@/models/StoredUpload";

export const runtime = "nodejs";

const notFound = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });

export async function GET(_req: Request, ctx: { params: Promise<{ folder: string; filename: string }> }) {
  const { folder, filename } = await ctx.params;
  // Strict allowlists make traversal impossible: no dots beyond the extension, no slashes, generated names only.
  if (!isUploadFolder(folder) || !FILENAME_RE.test(filename)) return notFound();
  try {
    await connectDb();
    const doc = await StoredUpload.findOne({ folder, filename }, { data: 1, mimeType: 1, size: 1 }).lean();
    if (!doc) return notFound();
    // ponytail: the image is fully buffered from its BSON document (<= 8 MB). Move to GridFS streaming if files grow larger.
    const bytes = doc.data instanceof Buffer ? doc.data : Buffer.from((doc.data as { buffer: ArrayBuffer }).buffer);
    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType,
        "Content-Length": String(bytes.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": "inline",
      },
    });
  } catch {
    return new Response("Unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
