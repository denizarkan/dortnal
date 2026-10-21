import { expect, test } from "@playwright/test";
import english from "../../src/i18n/locales/en.json";
import turkish from "../../src/i18n/locales/tr.json";

test("unprefixed hero stays Turkish with an English browser preference", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Urla Sanat Sokağı’nda eşsiz bir Gastropub, Mahalle Meyhanesi ve Etkinlik Mekanı");
  await expect(page.getByRole("link", { name: "Masamıza Katılın" })).toHaveAttribute("href", "/rezervasyon");
  await expect(page.getByRole("link", { name: "Sahnede Ne Var?" })).toHaveAttribute("href", "/etkinlikler");
});

test("English hero has translated copy and working destination", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(english.Home.heading);
  await page.getByRole("link", { name: "What’s on Stage?" }).click();
  await expect(page).toHaveURL(/\/en\/events$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(turkish.Events.heroTitle);
});

test("navigation opens, traps focus, and closes with Escape", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Menü", exact: true });
  const dialog = page.getByRole("dialog", { name: "Ana navigasyon" });
  await expect(dialog).not.toBeVisible();
  await trigger.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("navigation", { name: "Ana navigasyon" }).getByRole("link")).toHaveCount(8);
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

test("language switch opens the equivalent English hero", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Dil seçimi" }).getByRole("link", { name: "English", exact: true }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole("link", { name: "Join Our Table" })).toBeVisible();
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
  await page.getByRole("button", { name: "Videoyu duraklat" }).click();
  await expect(page.getByRole("button", { name: "Videoyu oynat" })).toBeVisible();
  await expect.poll(() => page.locator(".hero-video").evaluate((video) => (video as HTMLVideoElement).paused)).toBe(true);
  await page.getByRole("button", { name: "Videoyu oynat" }).click();
  await expect(page.getByRole("button", { name: "Videoyu duraklat" })).toBeVisible();
});
