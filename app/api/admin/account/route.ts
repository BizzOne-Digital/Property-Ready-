import { hashPassword, requireAdmin, revokeOtherSessions, verifyPassword } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { HttpError, handle, json, readJson } from "@/lib/http";
import { assertSameOrigin, rateLimit } from "@/lib/security";
import { passwordChangeSchema } from "@/lib/validation";
import { Admin } from "@/models/Admin";

export const runtime = "nodejs";

export const PATCH = handle(async (req: Request) => {
  assertSameOrigin(req);
  await connectDb();
  const admin = await requireAdmin(req);
  const { currentPassword, newPassword } = await readJson(req, passwordChangeSchema, 1_024);
  await rateLimit("password", admin.id, 5, 60 * 15);

  const record = await Admin.findById(admin.id);
  if (!record || !(await verifyPassword(record.passwordHash, currentPassword))) throw new HttpError(400, "Current password is incorrect.");
  record.passwordHash = await hashPassword(newPassword);
  await record.save();
  // Security change: sign out every other device.
  await revokeOtherSessions(admin.id, admin.token);
  return json({ ok: true });
});
