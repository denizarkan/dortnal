import { expect, test } from "@playwright/test";

for (const locale of ["tr", "en"] as const) {
  test(`${locale}: shared drink tables align every category and retain compact mobile rows`, async ({ page }) => {
    await page.goto(locale === "en" ? "/en/menu" : "/menu");
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole("button", { name: locale === "en" ? "Drinks" : "İçecekler", exact: true }).click();
    for (const width of [768, 1280, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const problems = await page.locator("#menu-panel-drinks").evaluate(panel => {
        const problems: string[] = [];
        for (const table of panel.querySelectorAll("table")) {
          const name = document.getElementById(table.getAttribute("aria-labelledby")!)!.textContent;
          if (getComputedStyle(table).display !== "table") problems.push(`${name}: not a table`);
          const columns = [...table.querySelectorAll("thead th")].map(cell => cell.getBoundingClientRect().left);
          for (const row of table.querySelectorAll("tbody tr")) {
            if (row.querySelector("td[colspan]")) continue;
            [...row.children].forEach((cell, index) => {
              const bounds = cell.getBoundingClientRect();
              if (Math.abs(bounds.left - columns[index]) > 1) problems.push(`${name}: shifted column ${index}`);
              if (cell.tagName === "TD" && cell.textContent) {
                const range = document.createRange();
                range.selectNodeContents(cell);
                if (range.getBoundingClientRect().right > bounds.right + 1) problems.push(`${name}: overflowing price`);
              }
            });
          }
        }
        if (document.documentElement.scrollWidth > innerWidth) problems.push("Page overflows horizontally");
        return problems;
      });
      expect(problems, `${width}px`).toEqual([]);
      const blended = page.getByRole("table", { name: "Blended Scotch", exact: true });
      await expect(blended.getByRole("columnheader")).toHaveText([locale === "en" ? "Item" : "Ürün", "6 cl", "12 cl", "35 cl", "70 cl"]);
      const bottle = blended.getByRole("row").filter({ has: page.getByRole("heading", { name: "Chivas Regal Extra", exact: true }) });
      await expect(bottle.locator("td").nth(0)).toBeEmpty();
      await expect(bottle.locator("td").nth(2)).not.toBeEmpty();
      if (locale === "tr" && width === 1280) {
        await blended.screenshot({ path: "tmp/menu-table-desktop.png" });
      }
    }
    await page.setViewportSize({ width: 393, height: 851 });
    await expect(page.locator("#menu-panel-drinks table").first()).toBeHidden();
    const mobileBottle = page.locator("#menu-panel-drinks article").filter({ has: page.getByRole("heading", { name: "Chivas Regal Extra", exact: true }) });
    await expect(mobileBottle).toBeVisible();
    await expect(mobileBottle.locator("dt")).toHaveText(["35 cl"]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (locale === "tr") await mobileBottle.screenshot({ path: "tmp/menu-table-mobile.png" });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.getByRole("searchbox").fill("Chivas Regal Extra");
    const filtered = page.getByRole("table", { name: "Blended Scotch", exact: true });
    await expect(filtered.getByRole("columnheader")).toHaveCount(5);
    await expect(filtered.locator("tbody tr")).toHaveCount(1);
    await expect(filtered.locator("tbody td").nth(2)).not.toBeEmpty();
  });
}
