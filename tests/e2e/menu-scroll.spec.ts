import { expect, test, type Locator, type Page } from "@playwright/test";

const navigation = (page: Page) => page.locator('nav:has(a[href^="#category-"])');

async function scrollToCategory(page: Page, category: Locator) {
  const id = await category.getAttribute("id");
  await page.evaluate((id) => {
    const section = document.getElementById(id!)!;
    const navigation = document.querySelector('nav:has(a[href^="#category-"])')!;
    const stickyHeight = navigation.parentElement!.getBoundingClientRect().height;
    window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY - stickyHeight + 16, behavior: "instant" });
  }, id);
}

for (const locale of ["tr", "en"] as const) {
  const url = locale === "en" ? "/en/menu" : "/menu";

  test(`${locale}: scrolling food categories updates one active navigation link in both directions`, async ({ page }) => {
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const nav = navigation(page);
    const links = nav.locator("a");
    const active = nav.locator('a[aria-current="location"]');
    const hrefs = await links.evaluateAll((elements) => elements.map((element) => element.getAttribute("href")!));
    expect(hrefs.length).toBeGreaterThan(5);
    for (const index of [2, 5, 1]) {
      await scrollToCategory(page, page.locator(hrefs[index]));
      await expect(active).toHaveCount(1);
      await expect(active).toHaveAttribute("href", hrefs[index]);
    }
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect(active).toHaveAttribute("href", hrefs.at(-1)!);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(active).toHaveAttribute("href", hrefs[0]);
    await links.nth(3).click();
    await expect(active).toHaveAttribute("href", hrefs[3]);
    // Scrolling away from a clicked category must resume tracking the page.
    await scrollToCategory(page, page.locator(hrefs[1]));
    await expect(active).toHaveAttribute("href", hrefs[1]);
  });

  test(`${locale}: grouped drinks stay active across subcategories and search results`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(url);
    await page.locator("#menu-tab-drinks").click();
    const nav = navigation(page);
    const active = nav.locator('a[aria-current="location"]');
    const panel = page.locator("#menu-panel-drinks");
    for (const name of ["Japanese Whisky", locale === "en" ? "Single Malt Scotch" : "Single Malts Scotch"]) {
      const section = panel.locator("section").filter({ has: page.getByRole("heading", { name, exact: true }) });
      await scrollToCategory(page, section);
      await expect(active).toHaveCount(1);
      await expect(active).toHaveAttribute("aria-label", locale === "en" ? "Whiskies" : "Viskiler");
    }
    const beer = panel.locator("section").filter({ has: page.getByRole("heading", { name: locale === "en" ? "Bottled Beer" : "Şişe Bira", exact: true }) });
    await scrollToCategory(page, beer);
    await expect(active).toHaveAttribute("aria-label", locale === "en" ? "Beers" : "Biralar");
    const search = page.getByRole("searchbox");
    await search.fill("Courvoisier VS");
    await expect(active).toHaveCount(1);
    await expect(active).toHaveAttribute("aria-label", locale === "en" ? "Cognac" : "Konyaklar");
    await search.fill("no-matching-menu-item-12345");
    await expect(nav.locator("a")).toHaveCount(0);
    await search.clear();
    await expect(active).toHaveCount(1);
    await page.locator("#menu-tab-food").click();
    await expect(active).toHaveCount(1);
    expect(await active.getAttribute("href")).toBe(await nav.locator("a").first().getAttribute("href"));
  });
}
