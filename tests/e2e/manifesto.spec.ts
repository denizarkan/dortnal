import { expect, test } from "@playwright/test";

test("manifesto reveals when scrolled into view and remains readable", async ({ page }) => {
  await page.goto("/");
  const section = page.locator(".manifesto-section");
  const copy = section.locator(".manifesto-copy");
  await expect(copy).toHaveAttribute("data-reveal", "pending");
  await section.scrollIntoViewIfNeeded();
  await expect(copy).toHaveAttribute("data-reveal", "visible");
  await expect.poll(() => copy.locator(".reveal-word").evaluateAll((words) => words.every((word) => Number(getComputedStyle(word).opacity) === 1))).toBe(true);
  await expect(section.locator("img.manifesto-photo")).toHaveCount(1);
  await expect(section).toHaveCSS("background-image", "none");
  await expect(copy).toHaveCSS("text-align", "center");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const centered = await copy.evaluate((element) => { const rect = element.getBoundingClientRect(); return Math.abs(rect.left + rect.width / 2 - innerWidth / 2); });
  expect(centered).toBeLessThan(1);
  await page.evaluate(() => window.scrollTo(0, 0));
  await section.scrollIntoViewIfNeeded();
  await expect(copy).toHaveAttribute("data-reveal", "visible");
});

test("reduced motion shows the manifesto immediately without animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const copy = page.locator(".manifesto-copy");
  await expect(copy).toHaveAttribute("data-reveal", "visible");
  const word = copy.locator(".reveal-word").first();
  await expect(word).toHaveCSS("animation-name", "none");
  await expect(word).toHaveCSS("opacity", "1");
});

test("English manifesto keeps the translated copy", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator("#manifesto-heading")).toHaveText("We believe pleasure, responsibility and action are complementary values that should coexist.");
});

test("manifesto content is available without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:3000/");
  await expect(page.locator("#manifesto-heading")).toHaveText("Haz, sorumluluk ve eylemin birbirini tamamlayan, bir arada var olması gereken değerler olduğuna inanıyoruz.");
  expect(await page.locator(".manifesto-copy").getAttribute("data-reveal")).toBeNull();
  await context.close();
});
