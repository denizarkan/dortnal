import { expect, test } from "@playwright/test";

for (const locale of ["tr", "en"] as const) {
  test(`${locale}: homepage footer has contact, navigation, legal links and responsive layout`, async ({ page }, testInfo) => {
    await page.goto(locale === "en" ? "/en" : "/");
    await page.evaluate(() => document.fonts.ready);
    const footer = page.getByRole("contentinfo");
    await footer.scrollIntoViewIfNeeded();
    await expect(footer.getByRole("img", { name: "Dörtnal", exact: true })).toBeVisible();
    await expect(footer.locator('a[href="tel:+905308511140"]')).toHaveText("0530 851 11 40");
    await expect(footer.locator('a[href="mailto:dortnalurla@gmail.com"]')).toContainText("dortnalurla@gmail.com");
    await expect(footer.locator("address")).toContainText("Dere Sk. No.22");
    await expect(footer.locator("address")).toContainText("Urla - İzmir");
    await expect(footer.locator('a[href="https://www.instagram.com/dortnalurla/"]')).toContainText("@dortnalurla");
    const navigation = footer.getByRole("navigation", { name: locale === "en" ? "Footer navigation" : "Alt menü", exact: true });
    await expect(navigation.getByRole("link")).toHaveCount(8);
    await expect(navigation.getByRole("link", { name: locale === "en" ? "Menu" : "Menü", exact: true })).toHaveAttribute("href", locale === "en" ? "/en/menu" : "/menu");
    const legal = footer.getByRole("navigation", { name: locale === "en" ? "Legal information" : "Yasal bilgiler", exact: true });
    await expect(legal.getByRole("link")).toHaveCount(3);
    await expect(footer).toContainText(`© ${new Date().getFullYear()} Dörtnal.`);
    for (const width of [320, 393, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await footer.scrollIntoViewIfNeeded();
      const overflow = await footer.evaluate(element => {
        const bounds = element.getBoundingClientRect();
        return [...element.querySelectorAll("a, h2, address")].filter(child => {
          const rect = child.getBoundingClientRect();
          return rect.left < bounds.left - 1 || rect.right > bounds.right + 1;
        }).map(child => child.textContent);
      });
      expect(overflow, `${locale}, ${width}px`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (locale === "tr" && testInfo.project.name === "chromium" && [393, 1440].includes(width)) {
        const footerHeight = Math.ceil((await footer.boundingBox())!.height);
        await page.setViewportSize({ width, height: Math.max(1000, footerHeight + 20) });
        // Arrive by scrolling down so the returning header does not cover the preview.
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
        await expect(page.locator(".site-header")).not.toHaveAttribute("data-scroll");
        await footer.evaluate(element => window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY, behavior: "instant" }));
        await expect(page.locator(".site-header")).toHaveAttribute("data-scroll", "hidden");
        await expect(page.locator(".site-header")).toBeHidden();
        await footer.screenshot({ path: `tmp/footer-${width}.png` });
      }
    }
    const hrefs = await legal.getByRole("link").evaluateAll(links => links.map(link => link.getAttribute("href")!));
    for (const href of hrefs) {
      const response = await page.request.get(href);
      expect(response.status(), href).toBe(200);
      const html = await response.text();
      expect(html).toContain(locale === "en" ? "Draft document" : "Taslak metin");
      expect(html).toContain('content="noindex');
    }
    await footer.locator('a[href="#page-top"]').click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await footer.scrollIntoViewIfNeeded();
    await legal.getByRole("link").first().click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(locale === "en" ? "Privacy" : "Gizlilik");
    await page.locator(".site-header .language-switch").getByRole("link", { name: locale === "en" ? "Türkçe" : "English", exact: true }).click();
    await expect(page).toHaveURL(locale === "en" ? /\/yasal\/gizlilik$/ : /\/en\/legal\/privacy$/);
  });
}
