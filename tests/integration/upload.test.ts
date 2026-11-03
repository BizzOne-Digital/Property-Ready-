import { describe, expect, it } from "vitest";
import { createAdmin, imageForm, images, loginCookie, params, req, withTestDb } from "./helpers";

withTestDb();

async function upload(form: FormData, cookie?: string) {
  const { POST } = await import("@/app/api/upload/route");
  return POST(req("/api/upload", { method: "POST", form, cookie }));
}
async function fetchImage(folder: string, filename: string) {
  const { GET } = await import("@/app/api/uploads/[folder]/[filename]/route");
  return GET(req(`/api/uploads/${folder}/${filename}`), params({ folder, filename }));
}
async function authed() {
  await createAdmin();
  return loginCookie();
}

describe("POST /api/upload", () => {
  it.each([
    ["png", images.png, "image/png"],
    ["jpg", images.jpeg, "image/jpeg"],
    ["webp", images.webp, "image/webp"],
    ["gif", images.gif, "image/gif"],
  ])("accepts a valid %s and returns its public URL", async (ext, bytes, type) => {
    const cookie = await authed();
    const res = await upload(imageForm(bytes, "gallery", `x.${ext}`, type), cookie);
    expect(res.status).toBe(201);
    const { url } = await res.json();
    expect(url).toMatch(new RegExp(`^/api/uploads/gallery/\\d{13}-[a-f0-9]{16}\\.${ext}$`));
  });

  it("rejects unsupported formats even with an image MIME type", async () => {
    const cookie = await authed();
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    expect((await upload(imageForm(svg, "gallery", "x.png", "image/png"), cookie)).status).toBe(415);
    const pdf = Buffer.from("%PDF-1.7\n%âãÏÓ\n1 0 obj<<>>endobj\n");
    expect((await upload(imageForm(pdf, "gallery", "x.pdf", "application/pdf"), cookie)).status).toBe(415);
  });

  it("rejects a file whose signature does not match an image", async () => {
    const cookie = await authed();
    const res = await upload(imageForm(Buffer.from("definitely not a png file at all"), "gallery", "fake.png", "image/png"), cookie);
    expect(res.status).toBe(415);
  });

  it("rejects files above the configured maximum", async () => {
    const cookie = await authed();
    process.env.UPLOAD_MAX_BYTES = "1024";
    const big = Buffer.concat([images.png, Buffer.alloc(4096)]);
    const res = await upload(imageForm(big), cookie);
    delete process.env.UPLOAD_MAX_BYTES;
    expect(res.status).toBe(413);
  });

  it("rejects folders outside the whitelist", async () => {
    const cookie = await authed();
    expect((await upload(imageForm(images.png, "../secrets"), cookie)).status).toBe(400);
    expect((await upload(imageForm(images.png, "uploads"), cookie)).status).toBe(400);
  });

  it("rejects unauthenticated uploads", async () => {
    expect((await upload(imageForm(images.png))).status).toBe(401);
  });

  it("gives every upload a unique filename, even for identical files", async () => {
    const cookie = await authed();
    const a = await (await upload(imageForm(images.png), cookie)).json();
    const b = await (await upload(imageForm(images.png), cookie)).json();
    expect(a.url).not.toBe(b.url);
  });

  it("never writes to the local filesystem", async () => {
    const fs = await import("node:fs");
    const cookie = await authed();
    await upload(imageForm(images.png), cookie);
    expect(fs.existsSync("public/uploads")).toBe(false);
  });
});

describe("GET /api/uploads/[folder]/[filename]", () => {
  it("serves the stored binary with correct headers", async () => {
    const cookie = await authed();
    const { url } = await (await upload(imageForm(images.png), cookie)).json();
    const [, , , folder, filename] = url.split("/");
    const res = await fetchImage(folder, filename);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/png");
    expect(res.headers.get("content-length")).toBe(String(images.png.length));
    expect(res.headers.get("cache-control")).toBe("public, max-age=31536000, immutable");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(Buffer.from(await res.arrayBuffer()).equals(images.png)).toBe(true);
  });

  it("returns 404 for a missing image", async () => {
    expect((await fetchImage("gallery", "1790000000000-a1b2c3d4e5f60789.png")).status).toBe(404);
  });

  it.each([
    ["gallery", "..%2F..%2Fetc%2Fpasswd"],
    ["gallery", "../secret.png"],
    ["gallery", "a\\b.png"],
    ["../gallery", "1790000000000-a1b2c3d4e5f60789.png"],
    ["private", "1790000000000-a1b2c3d4e5f60789.png"],
    ["gallery", "photo.png"],
  ])("rejects traversal and malformed paths (%s/%s)", async (folder, filename) => {
    expect((await fetchImage(folder, filename)).status).toBe(404);
  });
});

describe("image replacement and deletion", () => {
  async function newGallery(cookie: string, before: string) {
    const { POST } = await import("@/app/api/admin/gallery/route");
    const res = await POST(req("/api/admin/gallery", { method: "POST", cookie, body: { caption: "Kitchen", serviceSlug: "deep-cleaning", beforeImage: before } }));
    return (await res.json()).item.id as string;
  }
  const count = async () => (await import("@/models/StoredUpload")).StoredUpload.countDocuments();

  it("deletes the old image only after the replacement is saved", async () => {
    const cookie = await authed();
    const first = (await (await upload(imageForm(images.png), cookie)).json()).url;
    const second = (await (await upload(imageForm(images.gif, "gallery", "b.gif", "image/gif"), cookie)).json()).url;
    const id = await newGallery(cookie, first);
    expect(await count()).toBe(2);
    const { PATCH } = await import("@/app/api/admin/gallery/[id]/route");
    const res = await PATCH(req(`/api/admin/gallery/${id}`, { method: "PATCH", cookie, body: { beforeImage: second } }), params({ id }));
    expect(res.status).toBe(200);
    expect(await count()).toBe(1);
    const [, , , folder, filename] = first.split("/");
    expect((await fetchImage(folder, filename)).status).toBe(404);
  });

  it("keeps the old image when the update fails validation", async () => {
    const cookie = await authed();
    const first = (await (await upload(imageForm(images.png), cookie)).json()).url;
    const id = await newGallery(cookie, first);
    const { PATCH } = await import("@/app/api/admin/gallery/[id]/route");
    const res = await PATCH(req(`/api/admin/gallery/${id}`, { method: "PATCH", cookie, body: { beforeImage: "https://evil.example/x.png" } }), params({ id }));
    expect(res.status).toBe(422);
    expect(await count()).toBe(1);
  });

  it("removes an image when the field is cleared, and on record deletion", async () => {
    const cookie = await authed();
    const first = (await (await upload(imageForm(images.png), cookie)).json()).url;
    const id = await newGallery(cookie, first);
    const { PATCH, DELETE } = await import("@/app/api/admin/gallery/[id]/route");
    await PATCH(req(`/api/admin/gallery/${id}`, { method: "PATCH", cookie, body: { beforeImage: "" } }), params({ id }));
    expect(await count()).toBe(0);
    const second = (await (await upload(imageForm(images.png), cookie)).json()).url;
    await PATCH(req(`/api/admin/gallery/${id}`, { method: "PATCH", cookie, body: { afterImage: second } }), params({ id }));
    expect(await count()).toBe(1);
    await DELETE(req(`/api/admin/gallery/${id}`, { method: "DELETE", cookie }), params({ id }));
    expect(await count()).toBe(0);
  });

  it("does not delete an image that is still referenced elsewhere", async () => {
    const cookie = await authed();
    const shared = (await (await upload(imageForm(images.png), cookie)).json()).url;
    const a = await newGallery(cookie, shared);
    await newGallery(cookie, shared);
    const { DELETE } = await import("@/app/api/admin/gallery/[id]/route");
    await DELETE(req(`/api/admin/gallery/${a}`, { method: "DELETE", cookie }), params({ id: a }));
    expect(await count()).toBe(1);
  });
});
