import { expect, test } from "@playwright/test";
import english from "../../src/i18n/locales/en.json" with { type: "json" };
import turkish from "../../src/i18n/locales/tr.json" with { type: "json" };

test("unprefixed homepage stays Turkish with an English browser preference", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(turkish.Homepage.heading);
  await expect(page.locator("#programme").getByRole("link", { name: turkish.Events.all })).toHaveAttribute("href", "/etkinlikler");
  await expect(page.getByRole("contentinfo").locator('a[href="/rezervasyon"]').first()).toBeVisible();
});

test("English homepage has translated copy and a working events link", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(english.Homepage.heading);
  await page.locator("#programme").getByRole("link", { name: english.Events.all }).click();
  await expect(page).toHaveURL(/\/en\/events$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(english.Navigation.events);
});

test("navigation opens, traps focus, and closes with Escape", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Menü", exact: true });
  const dialog = page.getByRole("dialog", { name: "Ana navigasyon" });
  await expect(dialog).not.toBeVisible();
  await trigger.click();
  await expect(dialog).toBeVisible();
  const primaryNavigation = dialog.locator(".navigation-primary").getByRole("navigation", { name: "Ana navigasyon" });
  await expect(primaryNavigation.getByRole("link")).toHaveCount(7);
  await expect(primaryNavigation.locator('a[href="/iletisim"]')).toHaveCount(0);
  await page.keyboard.press("Shift+Tab");
  await expect.poll(() => page.evaluate(() => document.querySelector("dialog")?.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

for (const reservedScrollbar of [false, true]) {
  test(`menu logo and language links stay aligned with reserved scrollbar ${reservedScrollbar}`, async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    if (reservedScrollbar) await page.addStyleTag({ content: "html { scrollbar-gutter: stable; }" });
    for (const width of [320, 393, 1440, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      const positions = async (selector: string) => page.locator(selector).evaluate((header) => {
        const logo = header.querySelector(".site-brand")!.getBoundingClientRect();
        const languages = header.querySelector(".language-switch")!.getBoundingClientRect();
        return { logo: logo.left, languages: languages.left };
      });
      const before = await positions(".site-header");
      await page.getByRole("button", { name: "Menü", exact: true }).click();
      const opened = await positions(".navigation-dialog-header");
      expect(Math.abs(opened.logo - before.logo)).toBeLessThan(.1);
      expect(Math.abs(opened.languages - before.languages)).toBeLessThan(.1);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog", { name: "Ana navigasyon" })).not.toBeVisible();
      const closed = await positions(".site-header");
      expect(Math.abs(closed.logo - before.logo)).toBeLessThan(.1);
      expect(Math.abs(closed.languages - before.languages)).toBeLessThan(.1);
      expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
    }
  });
}

test("language switch opens the equivalent English homepage", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Dil seçimi" }).getByRole("link", { name: "English", exact: true }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(english.Homepage.heading);
});

test("reduced motion leaves the background video paused", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Videoyu oynat" })).toBeVisible();
  await expect.poll(() => page.locator(".hero-video").evaluate((video) => (video as HTMLVideoElement).paused)).toBe(true);
});

test("unknown pages still return a real 404", async ({ request }) => {
  const response = await request.get("/this-page-does-not-exist");
  expect(response.status()).toBe(404);
});

test("background video can be paused and resumed", async ({ page }) => {
  await page.goto("/");
  await page.locator(".hero-video").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Videoyu duraklat" }).click();
  await expect(page.getByRole("button", { name: "Videoyu oynat" })).toBeVisible();
  await expect.poll(() => page.locator(".hero-video").evaluate((video) => (video as HTMLVideoElement).paused)).toBe(true);
  await page.getByRole("button", { name: "Videoyu oynat" }).click();
  await expect(page.getByRole("button", { name: "Videoyu duraklat" })).toBeVisible();
});
