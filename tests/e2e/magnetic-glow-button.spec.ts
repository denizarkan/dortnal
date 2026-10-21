import { expect, test } from "@playwright/test";

test("glow follows the pointer and fades when it leaves", async ({ page, isMobile }) => {
  test.skip(isMobile, "Cursor tracking is for devices with a precise hovering pointer.");
  await page.goto("/");
  const button = page.locator('.hero-actions [data-slot="magnetic-glow-button"]').first();
  const bounds = await button.boundingBox();
  expect(bounds).not.toBeNull();
  if (!bounds) return;
  await page.mouse.move(bounds.x + 18, bounds.y + bounds.height / 2);
  await expect.poll(() => button.evaluate((element) => parseFloat(element.style.getPropertyValue("--magnetic-glow-x")))).toBeCloseTo(18, 0);
  await expect.poll(() => button.evaluate((element) => getComputedStyle(element, "::after").opacity)).toBe("1");
  await page.mouse.move(bounds.x + bounds.width - 18, bounds.y + bounds.height / 2);
  await expect.poll(() => button.evaluate((element) => parseFloat(element.style.getPropertyValue("--magnetic-glow-x")))).toBeCloseTo(bounds.width - 18, 0);
  await page.mouse.move(0, 0);
  await expect.poll(() => button.evaluate((element) => getComputedStyle(element, "::after").opacity)).toBe("0");
});

test("keyboard focus is visible and the hero link still navigates", async ({ page }) => {
  await page.goto("/en");
  const button = page.getByRole("link", { name: "What’s on Stage?", exact: true });
  await button.focus();
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS("outline-style", "solid");
  expect(await button.evaluate((element) => parseFloat(getComputedStyle(element).outlineWidth))).toBeGreaterThan(0);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/en\/events$/);
});

test("reduced motion uses a static glow without cursor tracking", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const button = page.locator('.hero-actions [data-slot="magnetic-glow-button"]').first();
  await button.hover();
  await expect(button).toHaveCSS("transition-duration", "0s");
  expect(await button.evaluate((element) => element.style.getPropertyValue("--magnetic-glow-x"))).toBe("");
  expect(await button.evaluate((element) => element.style.getPropertyValue("--magnetic-glow-y"))).toBe("");
});

test("hero buttons fit narrow screens with usable tap targets", async ({ page }) => {
  await page.goto("/");
  for (const width of [320, 393, 640]) {
    await page.setViewportSize({ width, height: 851 });
    const bounds = await page.locator('.hero-actions [data-slot="magnetic-glow-button"]').evaluateAll((buttons) => buttons.map((button) => {
      const rectangle = button.getBoundingClientRect();
      return { left: rectangle.left, right: rectangle.right, height: rectangle.height };
    }));
    expect(bounds).toHaveLength(2);
    for (const button of bounds) {
      expect(button.left).toBeGreaterThanOrEqual(0);
      expect(button.right).toBeLessThanOrEqual(width);
      expect(button.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("touch taps retain the reservation destination", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Exercise the native touch path on the mobile project.");
  await page.goto("/");
  await page.getByRole("link", { name: "Masamıza Katılın", exact: true }).tap();
  await expect(page).toHaveURL(/\/rezervasyon$/);
});
