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

  test(`${locale}: category arrows page the menu while search and the switch stay visible`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(url);
    const nav = navigation(page);
    const previous = page.getByRole("button", { name: locale === "en" ? "Previous categories" : "Önceki kategoriler" });
    const next = page.getByRole("button", { name: locale === "en" ? "Next categories" : "Sonraki kategoriler" });
    const search = page.getByRole("searchbox");
    const drinksSwitch = page.getByRole("button", { name: locale === "en" ? "Drinks" : "İçecekler", exact: true });

    await expect(nav).toHaveCSS("scrollbar-width", "none");
    await expect(previous).toBeDisabled();
    await expect(next).toBeEnabled();
    await expect(search).toBeInViewport();
    await expect(drinksSwitch).toBeInViewport();

    await next.click();
    await expect.poll(() => nav.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
    await expect(previous).toBeEnabled();
    await previous.click();
    await expect(previous).toBeDisabled();
    await expect(search).toBeInViewport();
    await expect(drinksSwitch).toBeInViewport();
  });

  test(`${locale}: scrolling food categories updates one active navigation link in both directions`, async ({ page }) => {
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const firstGroup = page.locator("#category-group-girizgah");
    const subtitle = firstGroup.getByRole("heading", { level: 3, name: locale === "en" ? "Cold Meze" : "Soğuk Mezeler" });
    await expect(subtitle).toHaveCSS("text-transform", "uppercase");
    expect(await firstGroup.evaluate(group => {
      const content = group.querySelectorAll(":scope > figure, :scope > header > h2, :scope > header > p, :scope > section > header > h3");
      return Array.from(content, element => element.tagName);
    })).toEqual(["FIGURE", "H2", "P", "H3"]);
    const hotStarters = page.locator("#category-group-sicak-bir-fragman");
    await expect(hotStarters.locator(":scope > figure")).toHaveCount(1);
    await expect(hotStarters.locator(":scope > section > figure")).toHaveCount(0);
    await expect(hotStarters.locator(":scope > header > p")).toHaveCount(1);
    await expect(hotStarters.locator(":scope > section > header > p")).toHaveCount(0);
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
    const drinksSwitch = page.getByRole("button", { name: locale === "en" ? "Drinks" : "İçecekler", exact: true });
    const foodSwitch = page.getByRole("button", { name: locale === "en" ? "Food" : "Yemekler", exact: true });
    await expect(foodSwitch).toHaveCount(0);
    await drinksSwitch.click();
    await expect(drinksSwitch).toHaveCount(0);
    const nav = navigation(page);
    const active = nav.locator('a[aria-current="location"]');
    const panel = page.locator("#menu-panel-drinks");
    await expect(panel.locator("#category-group-antrakt > header > p")).toHaveCount(2);
    await expect(panel.locator("#category-group-directors-cut > header > p")).toHaveCount(1);
    for (const name of ["Japanese Whisky", locale === "en" ? "Single Malt Scotch" : "Single Malts Scotch"]) {
      const section = panel.getByRole("region", { name, exact: true });
      await scrollToCategory(page, section);
      await expect(active).toHaveCount(1);
      await expect(active).toHaveAttribute("aria-label", "Director's Cut");
    }
    const beer = panel.getByRole("region", { name: locale === "en" ? "Bottled Beer" : "Şişe Bira", exact: true });
    await scrollToCategory(page, beer);
    await expect(active).toHaveAttribute("aria-label", locale === "en" ? "Close-Up" : "Yakın Plan");
    const search = page.getByRole("searchbox");
    await search.fill("Courvoisier VS");
    await expect(active).toHaveCount(1);
    await expect(active).toHaveAttribute("aria-label", "Director's Cut");
    await search.fill("no-matching-menu-item-12345");
    await expect(nav.locator("a")).toHaveCount(0);
    await search.clear();
    await expect(active).toHaveCount(1);
    await foodSwitch.click();
    await expect(foodSwitch).toHaveCount(0);
    await expect(active).toHaveCount(1);
    expect(await active.getAttribute("href")).toBe(await nav.locator("a").first().getAttribute("href"));
  });
}
