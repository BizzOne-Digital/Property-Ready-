import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";

export class HttpError extends Error {
  constructor(public status: number, message: string, public details?: Record<string, string>) {
    super(message);
  }
}

export const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

export const fail = (status: number, error: string, fields?: Record<string, string>) =>
  json({ ok: false, error, ...(fields ? { fields } : {}) }, status);

/** Flatten Zod issues to { field: message } for form display. */
export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".") || "form";
    out[key] ??= issue.message;
  }
  return out;
}

/** Wrap a handler: known HttpErrors become safe JSON; anything else is logged without payloads. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (err) {
      if (err instanceof HttpError) return fail(err.status, err.message, err.details);
      const label = err instanceof Error ? `${err.name}: ${err.message.slice(0, 160)}` : "unknown";
      console.error("[api] unexpected error:", label);
      return fail(500, "Something went wrong. Please try again.");
    }
  };
}

/** Parse a JSON body with a hard size cap and a strict schema. */
export async function readJson<T extends z.ZodType>(req: Request, schema: T, maxBytes = 16_384): Promise<z.infer<T>> {
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "Request is too large.");
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new HttpError(400, "Invalid request body.");
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new HttpError(422, "Please check the highlighted fields.", fieldErrors(parsed.error));
  return parsed.data;
}
