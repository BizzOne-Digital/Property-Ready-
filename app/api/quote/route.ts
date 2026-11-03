import { connectDb } from "@/lib/db";
import { handle, json, readJson } from "@/lib/http";
import { notifyNewQuote } from "@/lib/notify";
import { assertSameOrigin, clientIp, rateLimit } from "@/lib/security";
import { quoteSchema } from "@/lib/validation";
import { QuoteRequest } from "@/models/QuoteRequest";

export const runtime = "nodejs";

export const POST = handle(async (req: Request) => {
  assertSameOrigin(req);
  const input = await readJson(req, quoteSchema, 8_192);
  await connectDb();
  await rateLimit("quote", clientIp(req), 5, 60 * 15);

  // Honeypot filled: pretend success so bots learn nothing, store nothing.
  if (input.website) return json({ ok: true }, 201);

  const { website: _hp, preferredDate, ...rest } = input;
  void _hp;
  const doc = await QuoteRequest.create({ ...rest, preferredDate: new Date(`${preferredDate}T12:00:00Z`), status: "New" });
  await notifyNewQuote(String(doc._id), rest.cleaningType).catch(() => undefined);
  return json({ ok: true }, 201);
});
