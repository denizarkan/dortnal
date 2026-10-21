import { expect, test, type Locator } from "@playwright/test";

async function expectRevealed(block: Locator) {
  await block.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(block).toHaveAttribute("data-reveal", "visible");
  await expect.poll(() => block.locator(".reveal-word").evaluateAll((words) =>
    words.length > 0 && words.every((word) => Number(getComputedStyle(word).opacity) === 1)
  )).toBe(true);
}

test("restaurant text reveals once when it enters the viewport", async ({ page }) => {
  await page.goto("/");
  const copy = page.locator(".restaurant-copy");
  await expect(copy).toHaveAttribute("data-reveal", "pending");
  await expect(copy.locator(".reveal-word").first()).toHaveCSS("opacity", "0");
  await expectRevealed(copy);
  const firstWord = copy.locator(".reveal-word").first();
  const startTime = await firstWord.evaluate((word) => word.getAnimations()[0]?.startTime);
  await page.evaluate(() => window.scrollTo(0, 0));
  await copy.scrollIntoViewIfNeeded();
  await expect(copy).toHaveAttribute("data-reveal", "visible");
  expect(await firstWord.evaluate((word) => word.getAnimations()[0]?.startTime)).toBe(startTime);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("stage header, event list items and genres reveal independently", async ({ page }) => {
  await page.goto("/");
  const intro = page.locator("header.stage-intro");
  const events = page.locator("ol.stage-programme > li.stage-event");
  const genres = page.locator("ul.stage-genres");
  await expect(intro).toHaveAttribute("data-reveal", "pending");
  await expect(events).toHaveCount(4);
  await expectRevealed(intro);
  for (const event of await events.all()) await expectRevealed(event);
  await expectRevealed(genres);
  await page.locator(".stage-event-trigger").last().focus();
  await expect(page.locator(".stage-event-trigger").last()).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("reduced motion immediately displays text in every section", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const section of [".manifesto-section", ".restaurant-section", ".stage-section"]) {
    await expect.poll(() => page.locator(`${section} .text-reveal`).evaluateAll((blocks) =>
      blocks.length > 0 && blocks.every((block) => block.getAttribute("data-reveal") === "visible")
    )).toBe(true);
    expect(await page.locator(`${section} .reveal-word`).evaluateAll((words) =>
      words.length > 0 && words.every((word) => {
        const style = getComputedStyle(word);
        return style.opacity === "1" && style.animationName === "none";
      })
    )).toBe(true);
  }
});

test("all revealed text remains available without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:3000/");
  for (const section of [".manifesto-section", ".restaurant-section", ".stage-section"]) {
    expect(await page.locator(`${section} .reveal-word`).evaluateAll((words) =>
      words.length > 0 && words.every((word) => getComputedStyle(word).opacity === "1")
    )).toBe(true);
  }
  await expect(page.locator("#restaurant-heading")).toContainText("Dörtnal’da");
  await expect(page.locator("#stage-heading")).toContainText("imza etkinliklerimiz.");
  await context.close();
});
