import { expect, test } from "@playwright/test";

test("the track contains the enlarged photo and its tilt, preserving the pagination gap", async ({ page, isMobile }) => {
  await page.setViewportSize(isMobile ? { width: 393, height: 851 } : { width: 2560, height: 1200 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/etkinlikler");
  const gallery = page.getByRole("region", { name: "Dörtnal’dan kareler" });
  await gallery.scrollIntoViewIfNeeded();
  const frames = await gallery.evaluate(element => {
    const photo = element.querySelector('button[aria-current="true"]:has(img)')!;
    const surface = photo.querySelector("span")!;
    const track = photo.parentElement!;
    const pagination = element.querySelector('button[aria-current="true"]:not(:has(img))')!.parentElement!;
    const margin = parseFloat(getComputedStyle(pagination).marginTop);
    const frames = [[0, 0], [-1, -1], [-1, 1], [1, -1], [1, 1]].map(([x, y]) => {
      element.style.setProperty("--gallery-pointer-x", String(x));
      element.style.setProperty("--gallery-pointer-y", String(y));
      const image = surface.getBoundingClientRect();
      const bounds = track.getBoundingClientRect();
      return { topClearance: image.top - bounds.top, bottomClearance: bounds.bottom - image.bottom, gap: pagination.getBoundingClientRect().top - image.bottom, margin };
    });
    element.style.removeProperty("--gallery-pointer-x");
    element.style.removeProperty("--gallery-pointer-y");
    return frames;
  });
  for (const frame of frames) {
    expect(frame.topClearance).toBeGreaterThanOrEqual(0);
    expect(frame.bottomClearance).toBeGreaterThanOrEqual(0);
    expect(frame.gap).toBeGreaterThanOrEqual(frame.margin - 1);
  }
});

test("only the enlarged center photo follows the mouse and returns to neutral on exit", async ({ page, isMobile }) => {
  test.skip(isMobile, "Mouse perspective is reserved for devices with a fine pointer.");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/etkinlikler");
  const gallery = page.getByRole("region", { name: "Dörtnal’dan kareler" });
  await gallery.scrollIntoViewIfNeeded();
  const track = gallery.locator("div").first();
  const selected = gallery.locator('button[aria-current="true"]:has(img)');
  const surface = selected.locator("span");
  const sides = gallery.locator('button[data-visible="true"]:not([aria-current])');
  const sideTransforms = await sides.evaluateAll(elements => elements.map(element => getComputedStyle(element).transform));
  expect(await selected.evaluate(element => element.getBoundingClientRect().width / (element as HTMLElement).offsetWidth)).toBeGreaterThan(1.1);
  const rotation = () => surface.evaluate(element => {
    const matrix = new DOMMatrix(getComputedStyle(element).transform);
    return { x: matrix.m23, y: matrix.m13 };
  });
  const bounds = (await selected.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width * .8, bounds.y + bounds.height * .7);
  await expect.poll(async () => Math.abs((await rotation()).y)).toBeGreaterThan(.04);
  const right = await rotation();
  await expect.poll(async () => Math.abs((await rotation()).x)).toBeGreaterThan(.01);
  await page.mouse.move(bounds.x + bounds.width * .2, bounds.y + bounds.height * .3);
  await expect.poll(async () => (await rotation()).y * right.y).toBeLessThan(0);
  await expect.poll(async () => (await rotation()).x * right.x).toBeLessThan(0);
  expect(await sides.evaluateAll(elements => elements.map(element => getComputedStyle(element).transform))).toEqual(sideTransforms);
  expect(await sides.locator("span").evaluateAll(elements => elements.map(element => getComputedStyle(element).transform))).toEqual(["none", "none", "none", "none"]);
  await expect(track).toHaveCSS("transform", "none");
  await page.mouse.move(-20, -20);
  await expect.poll(async () => Math.abs((await rotation()).y)).toBeLessThan(.001);
  await expect.poll(async () => Math.abs((await rotation()).x)).toBeLessThan(.001);

  await page.mouse.move(bounds.x + bounds.width * .8, bounds.y + bounds.height * .7);
  await expect.poll(async () => Math.abs((await rotation()).y)).toBeGreaterThan(.04);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(surface).toHaveCSS("transform", "none");
});

test("gallery advances every five seconds and pauses during interaction and reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/etkinlikler");
  const gallery = page.getByRole("region", { name: "Dörtnal’dan kareler" });
  await gallery.scrollIntoViewIfNeeded();
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100));
  await page.clock.runFor(50);
  // Restart the idle period at a known instant without focusing a control.
  await gallery.dispatchEvent("pointerleave", { pointerType: "mouse" });
  const selected = gallery.locator('button[aria-current="true"]:has(img)');
  const initial = await selected.getAttribute("aria-label");
  await page.clock.runFor(4999);
  await expect(selected).toHaveAttribute("aria-label", initial!);
  await page.clock.runFor(1);
  await expect(selected).not.toHaveAttribute("aria-label", initial!);

  await gallery.dispatchEvent("pointerenter", { pointerType: "mouse" });
  const hovered = await selected.getAttribute("aria-label");
  await page.clock.runFor(10000);
  await expect(selected).toHaveAttribute("aria-label", hovered!);
  await gallery.dispatchEvent("pointerleave", { pointerType: "mouse" });
  await page.clock.runFor(5000);
  await expect(selected).not.toHaveAttribute("aria-label", hovered!);

  await gallery.getByRole("button", { name: "Sonraki fotoğraf", exact: true }).focus();
  const focused = await selected.getAttribute("aria-label");
  await page.clock.runFor(10000);
  await expect(selected).toHaveAttribute("aria-label", focused!);
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.runFor(10000);
  await expect(selected).toHaveAttribute("aria-label", focused!);
});

test("portrait gallery follows the hero and cycles through every photograph", async ({ page }, testInfo) => {
  const errors: string[] = [];
  const imagePositionWarnings: string[] = [];
  const imageRequests: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.text().includes('has "fill" and parent element with invalid "position"')) imagePositionWarnings.push(message.text());
  });
  page.on("request", request => {
    if (request.url().includes("/assets/images/events-gallery/")) imageRequests.push(request.url());
  });
  await page.goto("/etkinlikler");
  const gallery = page.getByRole("region", { name: "Dörtnal’dan kareler" });
  await gallery.scrollIntoViewIfNeeded();
  expect(await gallery.evaluate(element => element.previousElementSibling?.classList.contains("hero"))).toBe(true);
  await expect(gallery.getByRole("heading")).toHaveCount(0);
  const slides = gallery.locator("button:has(img)");
  await expect(slides).toHaveCount(11);
  await expect(gallery.locator('button[data-visible="true"]')).toHaveCount(5);
  const order = await slides.locator("img").evaluateAll(images => images.map(image => (image as HTMLImageElement).src));
  expect(new Set(order).size).toBe(11);
  const selected = gallery.locator('button[aria-current="true"]:has(img)');
  await gallery.locator('button[data-visible="true"] img').evaluateAll(images => Promise.all(images.map(image => (image as HTMLImageElement).decode())));
  await gallery.evaluate(element => Promise.all(element.getAnimations({ subtree: true }).map(animation => animation.finished)));
  expect(await selected.locator("img").evaluate(image => (image as HTMLImageElement).naturalHeight > (image as HTMLImageElement).naturalWidth)).toBe(true);
  const initial = await selected.getAttribute("aria-label");
  const center = await selected.boundingBox();
  const side = await gallery.locator('button[data-visible="true"]:not([aria-current])').first().boundingBox();
  expect(center!.height).toBeGreaterThan(side!.height);
  await page.screenshot({ path: `tmp/events-gallery-${testInfo.project.name}.png` });
  const seen = new Set([initial]);
  for (let index = 1; index <= 11; index++) {
    const previous = await selected.getAttribute("aria-label");
    await gallery.getByRole("button", { name: "Sonraki fotoğraf", exact: true }).click();
    await expect(selected).not.toHaveAttribute("aria-label", previous!);
    seen.add(await selected.getAttribute("aria-label"));
  }
  expect(seen.size).toBe(11);
  await expect(selected).toHaveAttribute("aria-label", initial!);
  await gallery.getByRole("button", { name: "Önceki fotoğraf", exact: true }).click();
  await expect(selected).toHaveAttribute("aria-label", /Fotoğraf 11:/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(imageRequests.length).toBeGreaterThan(0);
  for (const url of imageRequests) expect(url).toMatch(/\/events-gallery\/dortnal_venue_\d+-(320|640|960)\.webp$/);
  expect(errors).toEqual([]);
  expect(imagePositionWarnings).toEqual([]);
});

test("gallery supports side-photo selection, keyboard navigation, and reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/events");
  const gallery = page.getByRole("region", { name: "Dörtnal’dan kareler" });
  await gallery.scrollIntoViewIfNeeded();
  const selected = gallery.locator('button[aria-current="true"]:has(img)');
  const side = gallery.locator('button[data-visible="true"]:not([aria-current])').first();
  const label = await side.getAttribute("aria-label");
  await side.click();
  await expect(selected).toHaveAttribute("aria-label", label!);
  await selected.press("Home");
  await expect(selected).toHaveAttribute("aria-label", /Fotoğraf 1:/);
  await selected.press("ArrowLeft");
  await expect(selected).toHaveAttribute("aria-label", /Fotoğraf 11:/);
  await selected.press("ArrowRight");
  await expect(selected).toHaveAttribute("aria-label", /Fotoğraf 1:/);
  await expect(selected).toHaveCSS("transition-duration", "0s");
  await gallery.getByRole("button", { name: "Fotoğraf 6", exact: true }).click();
  await expect(selected).toHaveAttribute("aria-label", /Fotoğraf 6:/);
});

test("horizontal swipes change the photo while vertical gestures leave it selected", async ({ page }) => {
  await page.goto("/etkinlikler");
  const gallery = page.getByRole("region", { name: "Dörtnal’dan kareler" });
  await gallery.scrollIntoViewIfNeeded();
  const selected = gallery.locator('button[aria-current="true"]:has(img)');
  const gesture = { pointerId: 1, pointerType: "touch", isPrimary: true, button: 0 };
  await gallery.dispatchEvent("pointerdown", { ...gesture, clientX: 240, clientY: 200 });
  await gallery.dispatchEvent("pointerup", { ...gesture, clientX: 80, clientY: 210 });
  await expect(selected).toHaveAttribute("aria-label", /Fotoğraf 2:/);
  await gallery.dispatchEvent("pointerdown", { ...gesture, clientX: 160, clientY: 200 });
  await gallery.dispatchEvent("pointerup", { ...gesture, clientX: 170, clientY: 350 });
  await expect(selected).toHaveAttribute("aria-label", /Fotoğraf 2:/);
});
