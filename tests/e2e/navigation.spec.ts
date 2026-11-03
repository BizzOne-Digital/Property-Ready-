import { expect, test } from "@playwright/test";

const routes = ["/", "/about", "/services", "/services/deep-cleaning", "/contact", "/testimonials", "/faq", "/pricing", "/blogs", "/blogs/regular-cleaning-vs-deep-cleaning", "/booking", "/team", "/privacy", "/terms"];

test("every public route renders one h1, a unique title and no console errors", async ({ page }) => {
  const titles = new Set<string>();
  for (const path of routes) {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && !/maps|google|Failed to load resource/i.test(m.text()) && errors.push(m.text()));
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await expect(page.locator("h1"), path).toHaveCount(1);
    const title = await page.title();
    expect(titles.has(title), `duplicate title on ${path}`).toBe(false);
    titles.add(title);
    expect(await page.locator('link[rel="canonical"]').count(), path).toBe(1);
    expect(errors, path).toEqual([]);
    page.removeAllListeners("console");
  }
});

test("no public page shows a price", async ({ page }) => {
  for (const path of ["/", "/pricing", "/services"]) {
    await page.goto(path);
    await expect(page.locator("main")).not.toContainText(/\$\s?\d/);
  }
});

test("navigation works on this viewport", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog", { name: "Site menu" }).getByRole("link", { name: /services/i }).first().click();
  } else {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Services" }).click();
  }
  await expect(page).toHaveURL(/\/services$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("every angle");
  // No horizontal scrolling at this width.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("sitemap and robots are served", async ({ request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain("/services/deep-cleaning");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /admin");
});
