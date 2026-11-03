import { expect, test } from "@playwright/test";

const ADMIN = { email: "e2e-admin@example.com", password: "e2e-password-long-enough" };
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

test.describe.configure({ mode: "serial" });

test("a visitor submits a quote and the admin manages it", async ({ page }) => {
  const name = `E2E Visitor ${Date.now()}`;
  await page.goto("/contact");
  const form = page.getByRole("form", { name: "Free quote request" });
  await form.getByLabel("Full name").fill(name);
  await form.getByLabel("Phone number").fill("289-555-0199");
  await form.getByLabel("Email address").fill("visitor@example.com");
  await form.getByLabel("Property location").fill("Oakville");
  await form.getByLabel("Type of cleaning").selectOption("Move-Out Cleaning");
  const d = new Date(Date.now() + 9 * 86400000).toISOString().slice(0, 10);
  await form.getByLabel("Preferred date").fill(d);
  await form.getByRole("button", { name: /request my free quote/i }).click();
  await expect(page.getByText("Your request is with us.")).toBeVisible();

  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Email or password is incorrect.")).toBeVisible();
  await page.getByLabel("Password").fill(ADMIN.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await expect(page.getByText(name)).toBeVisible();

  await page.getByRole("link", { name: /quote requests/i }).click();
  await page.getByLabel(`Status for ${name}`).selectOption("Contacted");
  await expect(page.getByText("Marked as Contacted.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel(`Status for ${name}`)).toHaveValue("Contacted");
});

test("the admin uploads a website image that is then served from MongoDB", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Password").fill(ADMIN.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await page.goto("/admin/images");
  const slot = page.locator("li", { hasText: "Hero team photo" });
  await slot.locator('input[type="file"]').setInputFiles({ name: "hero.png", mimeType: "image/png", buffer: PNG });
  await expect(page.getByText("Image updated on the website.")).toBeVisible();
  const src = await slot.getByAltText(/preview/).getAttribute("src");
  const match = decodeURIComponent(src ?? "").match(/\/api\/uploads\/pages\/[^&]+\.png/);
  expect(match).not.toBeNull();
  const img = await page.request.get(match![0]);
  expect(img.status()).toBe(200);
  expect(img.headers()["content-type"]).toBe("image/png");

  // Anonymous uploads are refused.
  const anon = await page.context().browser()!.newContext();
  const res = await anon.request.post("/api/upload", { multipart: { folder: "pages", file: { name: "a.png", mimeType: "image/png", buffer: PNG } }, headers: { origin: "http://localhost:3200" } });
  expect(res.status()).toBe(401);
  await anon.close();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
});
