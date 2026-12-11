import { expect, test } from "@playwright/test";

const locales = [
  { home: "/", events: "/etkinlikler", venue: "/mekan", gallery: "Dörtnal fotoğraf galerisi", previous: "Önceki fotoğraf", next: "Sonraki fotoğraf" },
  { home: "/en", events: "/en/events", venue: "/en/venue", gallery: "Dörtnal photo gallery", previous: "Previous photo", next: "Next photo" },
] as const;

const photoOrder = [
  "dortnal_main_01",
  "dortnal_main_19",
  "dortnal_venue_02",
  "dortnal_main_02",
  "dortnal_venue_04",
  "dortnal_main_04",
  "dortnal_venue_06",
  "dortnal_main_06",
  "dortnal_venue_09",
  "dortnal_main_09",
  "dortnal_venue_12",
  "dortnal_main_12",
  "dortnal_venue_13",
] as const;

for (const locale of locales) {
  test("the courtyard on " + locale.events + " matches the homepage and follows the agenda", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });

    async function openCourtyard(path: string) {
      await page.goto(path);
      const section = page.locator('section[aria-labelledby="courtyard-heading"]');
      const gallery = section.getByRole("region", { name: locale.gallery, exact: true });
      await gallery.scrollIntoViewIfNeeded();
      await expect(section.getByRole("link")).toHaveAttribute("href", locale.venue);
      await expect(gallery.locator("[data-depth]")).toHaveCount(4);
      const photo = gallery.locator('[data-depth="0"] img');
      await expect(photo).toHaveAttribute("alt", /\S/);
      await photo.evaluate(image => (image as HTMLImageElement).decode());
      return { gallery, photo, section };
    }

    const home = await openCourtyard(locale.home);
    const firstPhoto = (await home.photo.getAttribute("alt"))!;
    const firstSource = (await home.photo.getAttribute("src"))!;
    const heading = (await home.section.getByRole("heading").textContent())!;
    const homeLayout = await home.section.locator('[class*="__courtyardLayout"]').evaluate(element => getComputedStyle(element).gridTemplateColumns);

    const events = await openCourtyard(locale.events);
    await expect(events.section.getByRole("heading")).toHaveText(heading);
    await expect(events.photo).toHaveAttribute("alt", firstPhoto);
    await expect(events.photo).toHaveAttribute("src", firstSource);
    expect(await events.section.locator('[class*="__courtyardLayout"]').evaluate(element => getComputedStyle(element).gridTemplateColumns)).toBe(homeLayout);
    expect(await events.section.evaluate(element => !!element.previousElementSibling?.querySelector("#events-agenda"))).toBe(true);

    const previous = events.gallery.getByRole("button", { name: locale.previous, exact: true });
    const next = events.gallery.getByRole("button", { name: locale.next, exact: true });
    await previous.press("Enter");
    await expect(events.photo).not.toHaveAttribute("alt", firstPhoto);
    await next.press("Enter");
    await expect(events.photo).toHaveAttribute("alt", firstPhoto);

    for (const name of photoOrder) {
      await expect(events.photo).toHaveAttribute("src", new RegExp(`^/_next/image\\?url=%2Fassets%2Fimages%2F${name}\\.`));
      const image = await events.photo.evaluate(async (element: HTMLImageElement) => {
        await element.decode();
        const current = new URL(element.currentSrc);
        return {
          pathname: current.pathname,
          sourceUrl: current.searchParams.get("url"),
          width: Number(current.searchParams.get("w")),
          candidates: element.srcset.split(",").map(candidate => candidate.trim().split(" ")[0]),
        };
      });
      expect(image.pathname).toBe("/_next/image");
      expect(image.sourceUrl).toMatch(new RegExp(`^/assets/images/${name}\\.`));
      expect(image.width).toBeGreaterThan(0);
      expect(new Set(image.candidates).size).toBeGreaterThan(1);
      expect(image.candidates.every(candidate => {
        const parsed = new URL(candidate, "http://127.0.0.1");
        return parsed.pathname === "/_next/image" && new RegExp(`^/assets/images/${name}\\.`).test(parsed.searchParams.get("url") ?? "");
      })).toBe(true);
      await next.click();
    }
    await expect(events.photo).toHaveAttribute("alt", firstPhoto);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
