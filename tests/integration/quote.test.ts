import { describe, expect, it } from "vitest";
import { req, withTestDb } from "./helpers";

withTestDb();

const future = () => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 7);
  return d.toISOString().slice(0, 10);
};
const valid = () => ({
  name: "Jordan Client",
  phone: "(289) 555-0134",
  email: "Jordan@Example.com",
  propertyLocation: "Mississauga, Erin Mills",
  cleaningType: "Deep Cleaning",
  preferredDate: future(),
  additionalDetails: "Two bedroom condo.",
  website: "",
});
async function submit(body: unknown, ip = "192.0.2.10", origin?: string | null) {
  const { POST } = await import("@/app/api/quote/route");
  return POST(req("/api/quote", { method: "POST", body, ip, origin }));
}
const stored = async () => (await import("@/models/QuoteRequest")).QuoteRequest.find().lean();

describe("POST /api/quote", () => {
  it("stores a valid request with normalized fields and New status", async () => {
    const res = await submit(valid());
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ ok: true });
    const [doc] = await stored();
    expect(doc.email).toBe("jordan@example.com");
    expect(doc.phone).toBe("2895550134");
    expect(doc.status).toBe("New");
    expect(doc.preferredDate.toISOString().slice(0, 10)).toBe(future());
  });

  it.each([
    ["missing name", { name: "" }, "name"],
    ["invalid email", { email: "not-an-email" }, "email"],
    ["invalid phone", { phone: "12" }, "phone"],
    ["invalid cleaning type", { cleaningType: "Window Washing" }, "cleaningType"],
    ["impossible date", { preferredDate: "2026-02-31" }, "preferredDate"],
    ["past date", { preferredDate: "2020-01-01" }, "preferredDate"],
    ["oversized details", { additionalDetails: "x".repeat(2001) }, "additionalDetails"],
  ])("rejects %s", async (_label, patch, field) => {
    const res = await submit({ ...valid(), ...patch });
    expect(res.status).toBe(422);
    expect((await res.json()).fields).toHaveProperty(field);
    expect(await stored()).toHaveLength(0);
  });

  it("rejects missing required fields", async () => {
    const res = await submit({ name: "Only a name" });
    expect(res.status).toBe(422);
    const { fields } = await res.json();
    expect(Object.keys(fields)).toEqual(expect.arrayContaining(["phone", "email", "propertyLocation", "cleaningType", "preferredDate"]));
  });

  it("rejects unexpected properties (no mass assignment)", async () => {
    const res = await submit({ ...valid(), status: "Completed" });
    expect(res.status).toBe(422);
  });

  it("rejects oversized request bodies", async () => {
    const res = await submit({ ...valid(), additionalDetails: "x".repeat(20000) });
    expect(res.status).toBe(413);
  });

  it("silently drops honeypot submissions", async () => {
    const res = await submit({ ...valid(), website: "http://spam.example" });
    expect(res.status).toBe(201);
    expect(await stored()).toHaveLength(0);
  });

  it("rate limits repeated submissions from one address", async () => {
    const statuses = [];
    for (let i = 0; i < 6; i++) statuses.push((await submit(valid(), "192.0.2.99")).status);
    expect(statuses.slice(0, 5)).toEqual([201, 201, 201, 201, 201]);
    expect(statuses[5]).toBe(429);
  });

  it("rejects cross-origin and origin-less posts", async () => {
    expect((await submit(valid(), "192.0.2.1", "https://evil.example")).status).toBe(403);
    expect((await submit(valid(), "192.0.2.2", null)).status).toBe(403);
  });
});
