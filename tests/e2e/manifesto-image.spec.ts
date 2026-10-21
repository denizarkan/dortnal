import { expect, test } from "@playwright/test";

test("manifesto photo stays full width while the page scrolls normally", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const photo = page.locator("img.manifesto-photo");
  await photo.scrollIntoViewIfNeeded();
  await photo.evaluate((element) => (element as HTMLImageElement).decode());
  const before = await photo.boundingBox();
  const viewportWidth = await page.evaluate(() => document.documentElement.getBoundingClientRect().width);
  const imageRatio = await photo.evaluate((element) => {
    const image = element as HTMLImageElement;
    return image.naturalWidth / image.naturalHeight;
  });
  expect(before!.width).toBeCloseTo(viewportWidth, 0);
  expect(before!.x).toBeCloseTo(0, 0);
  expect(before!.width / before!.height).toBeCloseTo(imageRatio, 2);
  const scrollY = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 180);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scrollY);
  const after = await photo.boundingBox();
  expect(after!.width).toBeCloseTo(before!.width, 0);
  expect(after!.height).toBeCloseTo(before!.height, 0);
  expect(after!.y).toBeLessThan(before!.y);
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
});
