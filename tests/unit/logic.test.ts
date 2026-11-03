import { afterEach, describe, expect, it } from "vitest";
import { isValidPreferredDate, UPLOAD_URL_RE } from "@/lib/validation";

describe("isValidPreferredDate", () => {
  const today = new Date("2026-11-04T15:00:00Z");
  it("accepts today and future dates", () => {
    expect(isValidPreferredDate("2026-11-04", today)).toBe(true);
    expect(isValidPreferredDate("2027-06-01", today)).toBe(true);
  });
  it("rejects past, impossible, malformed and far-future dates", () => {
    expect(isValidPreferredDate("2026-10-01", today)).toBe(false);
    expect(isValidPreferredDate("2026-02-30", today)).toBe(false);
    expect(isValidPreferredDate("11/04/2026", today)).toBe(false);
    expect(isValidPreferredDate("2030-01-01", today)).toBe(false);
  });
});

describe("upload URL format", () => {
  it("accepts only generated upload URLs", () => {
    expect(UPLOAD_URL_RE.test("/api/uploads/gallery/1790000000000-a1b2c3d4e5f60789.webp")).toBe(true);
    expect(UPLOAD_URL_RE.test("/api/uploads/gallery/../x.webp")).toBe(false);
    expect(UPLOAD_URL_RE.test("https://evil.example/a.png")).toBe(false);
    expect(UPLOAD_URL_RE.test("/api/uploads/secret/1790000000000-a1b2c3d4e5f60789.png")).toBe(false);
  });
});

describe("uploadMaxBytes", () => {
  afterEach(() => {
    delete process.env.VERCEL;
    delete process.env.UPLOAD_MAX_BYTES;
  });
  it("caps uploads at 4 MB on Vercel even if 8 MB is requested", async () => {
    const { uploadMaxBytes } = await import("@/lib/env");
    process.env.VERCEL = "1";
    process.env.UPLOAD_MAX_BYTES = String(8 * 1024 * 1024);
    expect(uploadMaxBytes()).toBe(4 * 1024 * 1024);
  });
  it("allows up to 8 MB on other hosts", async () => {
    const { uploadMaxBytes } = await import("@/lib/env");
    expect(uploadMaxBytes()).toBe(8 * 1024 * 1024);
    process.env.UPLOAD_MAX_BYTES = String(20 * 1024 * 1024);
    expect(uploadMaxBytes()).toBe(8 * 1024 * 1024);
  });
});
