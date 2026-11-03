import { describe, expect, it } from "vitest";
import { createAdmin, loginCookie, params, req, withTestDb } from "./helpers";

withTestDb();

async function authed() {
  await createAdmin();
  return loginCookie();
}

describe("admin content management", () => {
  it("edits a service overlay and rejects unknown services", async () => {
    const cookie = await authed();
    const { PATCH } = await import("@/app/api/admin/services/[slug]/route");
    const ok = await PATCH(req("/api/admin/services/deep-cleaning", { method: "PATCH", cookie, body: { shortDescription: "Updated copy.", visible: false } }), params({ slug: "deep-cleaning" }));
    expect(ok.status).toBe(200);
    const { Service } = await import("@/models/Service");
    expect(await Service.findOne({ slug: "deep-cleaning" }).lean()).toMatchObject({ shortDescription: "Updated copy.", visible: false });
    const bad = await PATCH(req("/api/admin/services/window-washing", { method: "PATCH", cookie, body: { visible: true } }), params({ slug: "window-washing" }));
    expect(bad.status).toBe(404);
    const extra = await PATCH(req("/api/admin/services/deep-cleaning", { method: "PATCH", cookie, body: { title: "Renamed" } }), params({ slug: "deep-cleaning" }));
    expect(extra.status).toBe(422);
  });

  it("creates and updates gallery items without resetting unsent fields", async () => {
    const cookie = await authed();
    const { POST } = await import("@/app/api/admin/gallery/route");
    const created = await POST(req("/api/admin/gallery", { method: "POST", cookie, body: { caption: "Bathroom refresh", serviceSlug: "deep-cleaning", published: true } }));
    expect(created.status).toBe(201);
    const { id } = (await created.json()).item;
    const { PATCH } = await import("@/app/api/admin/gallery/[id]/route");
    const res = await PATCH(req(`/api/admin/gallery/${id}`, { method: "PATCH", cookie, body: { caption: "Bathroom deep clean" } }), params({ id }));
    expect(res.status).toBe(200);
    const { GalleryItem } = await import("@/models/GalleryItem");
    expect(await GalleryItem.findById(id).lean()).toMatchObject({ caption: "Bathroom deep clean", published: true });
  });

  it("approves testimonials, and only approved ones are public", async () => {
    const cookie = await authed();
    const { POST } = await import("@/app/api/admin/testimonials/route");
    const { id } = (await (await POST(req("/api/admin/testimonials", { method: "POST", cookie, body: { displayName: "Sam K.", text: "Excellent work." } }))).json()).item;
    const { getTestimonials } = await import("@/lib/content");
    const { Testimonial } = await import("@/models/Testimonial");
    expect(await Testimonial.countDocuments({ approved: true })).toBe(0);
    const { PATCH } = await import("@/app/api/admin/testimonials/[id]/route");
    await PATCH(req(`/api/admin/testimonials/${id}`, { method: "PATCH", cookie, body: { approved: true } }), params({ id }));
    expect(await Testimonial.countDocuments({ approved: true })).toBe(1);
    expect((await getTestimonials()).map((t) => t.displayName)).toEqual(["Sam K."]);
  });

  it("edits and reorders FAQs", async () => {
    const cookie = await authed();
    const { POST } = await import("@/app/api/admin/faqs/route");
    const a = (await (await POST(req("/api/admin/faqs", { method: "POST", cookie, body: { question: "Q1?", answer: "A1" } }))).json()).item;
    const dup = await POST(req("/api/admin/faqs", { method: "POST", cookie, body: { question: "Q1?", answer: "again" } }));
    expect(dup.status).toBe(409);
    const { PATCH } = await import("@/app/api/admin/faqs/[id]/route");
    const res = await PATCH(req(`/api/admin/faqs/${a.id}`, { method: "PATCH", cookie, body: { answer: "Better answer", order: 3 } }), params({ id: a.id }));
    expect(res.status).toBe(200);
    expect((await res.json()).item).toMatchObject({ answer: "Better answer", order: 3 });
  });

  it("changes quote status and filters by status and search", async () => {
    const cookie = await authed();
    const { QuoteRequest } = await import("@/models/QuoteRequest");
    const q = await QuoteRequest.create({ name: "Riley", phone: "2895550100", email: "riley@example.com", propertyLocation: "Brampton", cleaningType: "Residential Cleaning", preferredDate: new Date() });
    await QuoteRequest.create({ name: "Avery", phone: "2895550101", email: "avery@example.com", propertyLocation: "Oakville", cleaningType: "Deep Cleaning", preferredDate: new Date() });
    const { PATCH } = await import("@/app/api/admin/quotes/[id]/route");
    const id = String(q._id);
    expect((await PATCH(req(`/api/admin/quotes/${id}`, { method: "PATCH", cookie, body: { status: "Contacted" } }), params({ id }))).status).toBe(200);
    expect((await PATCH(req(`/api/admin/quotes/${id}`, { method: "PATCH", cookie, body: { status: "Deleted" } }), params({ id }))).status).toBe(422);
    const { GET } = await import("@/app/api/admin/quotes/route");
    const byStatus = await (await GET(req("/api/admin/quotes?status=Contacted", { cookie }))).json();
    expect(byStatus.rows.map((r: { name: string }) => r.name)).toEqual(["Riley"]);
    const bySearch = await (await GET(req("/api/admin/quotes?q=oak", { cookie }))).json();
    expect(bySearch.rows.map((r: { name: string }) => r.name)).toEqual(["Avery"]);
    const injection = await (await GET(req("/api/admin/quotes?q=.*", { cookie }))).json();
    expect(injection.total).toBe(0);
  });

  it("rejects modifications without a session or from another origin", async () => {
    const cookie = await authed();
    const { POST } = await import("@/app/api/admin/faqs/route");
    expect((await POST(req("/api/admin/faqs", { method: "POST", body: { question: "Q?", answer: "A" } }))).status).toBe(401);
    expect((await POST(req("/api/admin/faqs", { method: "POST", cookie, origin: "https://evil.example", body: { question: "Q?", answer: "A" } }))).status).toBe(403);
    const { PATCH } = await import("@/app/api/admin/quotes/[id]/route");
    expect((await PATCH(req("/api/admin/quotes/not-an-id", { method: "PATCH", cookie, body: { status: "New" } }), params({ id: "not-an-id" }))).status).toBe(404);
  });
});
