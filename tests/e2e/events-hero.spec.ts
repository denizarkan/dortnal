import { expect, test } from "@playwright/test";
import tr from "../../src/i18n/locales/tr.json";

for (const url of ["/etkinlikler", "/en/events"]) {
  test(`${url}: events cover fills the screen and keeps navigation usable`, async ({ page, isMobile }, testInfo) => {
    await page.setViewportSize(isMobile ? { width: 393, height: 851 } : { width: 1440, height: 900 });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const hero = page.locator('section[aria-labelledby="events-hero-heading"]');
    const upcoming = page.locator('section[aria-labelledby="upcoming-events-heading"]');
    await expect(upcoming.locator(".section-eyebrow")).toHaveText(tr.Events.eyebrow);
    await expect(upcoming.getByRole("heading", { level: 2, name: tr.Events.title, exact: true })).toBeVisible();
    await expect(hero.locator(".section-eyebrow")).toHaveText("Dörtnal Sahne");
    await expect(hero.getByRole("heading", { level: 1 })).toHaveText(tr.Events.heroTitle);
    await expect(hero.locator(".hero-description")).toHaveText(tr.Events.heroSubtitle);
    await expect(hero).not.toContainText("Etkinlik . Sahne . Masa . Deneyim");
    const cover = hero.locator("img");
    await expect(cover).toHaveAttribute("src", /dortnal_venue_12/);
    await cover.evaluate(image => (image as HTMLImageElement).decode());
    const geometry = await hero.evaluate(element => {
      const hero = element.getBoundingClientRect();
      const image = element.querySelector("img")!.getBoundingClientRect();
      const next = element.nextElementSibling!.getBoundingClientRect();
      return { top: hero.top, height: hero.height, viewport: innerHeight, imageWidth: image.width, heroWidth: hero.width, imageHeight: image.height, nextTop: next.top };
    });
    expect(geometry.top).toBeCloseTo(0, 0);
    expect(geometry.height).toBeGreaterThanOrEqual(geometry.viewport);
    expect(geometry.imageWidth).toBeCloseTo(geometry.heroWidth, 0);
    expect(geometry.imageHeight).toBeCloseTo(geometry.height, 0);
    expect(geometry.nextTop).toBeGreaterThanOrEqual(geometry.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator(".site-header .menu-toggle")).toHaveCSS("color", "rgb(245, 239, 229)");
    if (url === "/etkinlikler") await page.screenshot({ path: `tmp/events-hero-${testInfo.project.name}.png` });
    await page.locator(".site-header .menu-toggle").click();
    const dialog = page.locator(".navigation-dialog");
    await expect(dialog).toHaveAttribute("data-state", "open");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await page.evaluate(() => window.scrollTo({ top: innerHeight + 300, behavior: "instant" }));
    await expect(page.locator(".site-header")).toHaveAttribute("data-scroll", "hidden");
    await page.evaluate(() => window.scrollBy({ top: -150, behavior: "instant" }));
    await expect(page.locator(".site-header")).toHaveAttribute("data-scroll", "visible");
  });
}
