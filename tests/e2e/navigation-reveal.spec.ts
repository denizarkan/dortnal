import { expect, test } from "@playwright/test";

// Headless Chromium normally hides desktop scrollbars, masking layout shifts.
test.use({ launchOptions: {
  ignoreDefaultArgs: ["--hide-scrollbars"],
  args: ["--disable-features=OverlayScrollbar,OverlayScrollbars"],
} });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
});

test("background reveals from the icon while the header stays stationary", async ({ page }) => {
  const positions = await page.locator(".site-header").evaluate((header) =>
    Array.from(header.querySelectorAll(".site-brand, .language-switch")).map((el) => el.getBoundingClientRect().left),
  );
  const geometry = await page.locator(".site-header .menu-toggle").evaluate((button) => {
    const icon = button.querySelector("svg")!.getBoundingClientRect();
    (button as HTMLButtonElement).click();
    const background = document.querySelector(".navigation-surface")!;
    const animation = background.getAnimations()[0];
    animation.pause();
    animation.currentTime = 350;
    const keyframes = (animation.effect as KeyframeEffect).getKeyframes();
    return {
      x: icon.left + icon.width / 2,
      y: icon.top + icon.height / 2,
      width: innerWidth,
      height: innerHeight,
      start: String(keyframes[0].clipPath),
      end: String(keyframes[1].clipPath),
      middle: getComputedStyle(background).clipPath,
    };
  });
  const dialog = page.locator(".navigation-dialog");
  await expect(dialog).toHaveAttribute("data-state", "opening");
  await expect(page.locator(".navigation-list")).toBeHidden();
  const circle = (value: string) => value.match(/circle\(([\d.]+)px at ([\d.]+)px ([\d.]+)px\)/)!.slice(1).map(Number);
  const [startRadius, originX, originY] = circle(geometry.start);
  expect(startRadius).toBe(0);
  expect(originX).toBeCloseTo(geometry.x, 2);
  expect(originY).toBeCloseTo(geometry.y, 2);
  const [radius] = circle(geometry.end);
  expect(radius).toBeGreaterThan(Math.hypot(Math.max(geometry.x, geometry.width - geometry.x), Math.max(geometry.y, geometry.height - geometry.y)));
  expect(circle(geometry.middle)[0]).toBeGreaterThan(0);
  expect(circle(geometry.middle)[0]).toBeLessThan(radius);
  const openedPositions = await page.locator(".navigation-dialog-header").evaluate((header) =>
    Array.from(header.querySelectorAll(".site-brand, .language-switch")).map((el) => el.getBoundingClientRect().left),
  );
  openedPositions.forEach((position, index) => expect(position).toBeCloseTo(positions[index], 1));
  await page.keyboard.press("Shift+Tab");
  await expect(page.locator(".navigation-dialog-header .language-switch a").last()).toBeFocused();
  await page.locator(".navigation-surface").evaluate((el) => el.getAnimations()[0].finish());
  await expect(dialog).toHaveAttribute("data-state", "open");
  await expect(page.locator(".navigation-list")).toBeVisible();
  await expect(page.locator(".navigation-surface")).toHaveCSS("clip-path", "none");

  await page.locator(".navigation-dialog-header .menu-toggle").evaluate((button) => {
    (button as HTMLButtonElement).click();
    const animation = document.querySelector(".navigation-surface")!.getAnimations()[0];
    animation.pause();
    animation.currentTime = 250;
  });
  await expect(dialog).toHaveAttribute("data-state", "closing");
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  await page.locator(".navigation-surface").evaluate((el) => el.getAnimations()[0].finish());
  await expect(dialog).toBeHidden();
  await expect(page.locator(".site-header .menu-toggle")).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  expect(await page.evaluate(() => document.documentElement.style.overflowY)).toBe("");
});

test("Escape can reverse an unfinished reveal and the menu can reopen", async ({ page }) => {
  await page.locator(".site-header .menu-toggle").evaluate((button) => {
    (button as HTMLButtonElement).click();
    const animation = document.querySelector(".navigation-surface")!.getAnimations()[0];
    animation.pause();
    animation.currentTime = 120;
  });
  const interruptedClip = await page.locator(".navigation-surface").evaluate((el) => getComputedStyle(el).clipPath);
  await page.keyboard.press("Escape");
  await expect(page.locator(".navigation-dialog")).toHaveAttribute("data-state", "closing");
  const closeStart = await page.locator(".navigation-surface").evaluate((el) => {
    const animation = el.getAnimations()[0];
    animation.pause();
    return String((animation.effect as KeyframeEffect).getKeyframes()[0].clipPath);
  });
  expect(closeStart).toBe(interruptedClip);
  await page.keyboard.press("Escape");
  await page.locator(".navigation-surface").evaluate((el) => el.getAnimations()[0].finish());
  await expect(page.locator(".navigation-dialog")).toBeHidden();
  await page.locator(".site-header .menu-toggle").click();
  await expect(page.locator(".navigation-dialog")).toHaveAttribute("data-state", "open");
  await page.keyboard.press("Escape");
  await expect(page.locator(".navigation-dialog")).toBeHidden();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  expect(await page.evaluate(() => document.documentElement.style.overflowY)).toBe("");
});

test("reduced motion skips the reveal, including preference changes during animation", async ({ page }) => {
  await page.locator(".site-header .menu-toggle").click();
  await page.locator(".navigation-surface").evaluate(element => element.getAnimations()[0].pause());
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".navigation-dialog")).toHaveAttribute("data-state", "open");
  await expect(page.locator(".navigation-surface")).toHaveCSS("clip-path", "none");
  await page.keyboard.press("Escape");
  await expect(page.locator(".navigation-dialog")).toBeHidden();
  await page.locator(".site-header .menu-toggle").click();
  await expect(page.locator(".navigation-dialog")).toHaveAttribute("data-state", "open");
  expect(await page.locator(".navigation-surface").evaluate((el) => el.getAnimations().length)).toBe(0);
  await page.locator(".navigation-dialog-header .menu-toggle").click();
  await expect(page.locator(".navigation-dialog")).toBeHidden();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  expect(await page.evaluate(() => document.documentElement.style.overflowY)).toBe("");
});

test("resizing finishes the reveal and navigation releases the page scroll lock", async ({ page }) => {
  await page.locator(".site-header .menu-toggle").click();
  await page.locator(".navigation-surface").evaluate(element => element.getAnimations()[0].pause());
  const viewport = page.viewportSize()!;
  await page.setViewportSize({ width: viewport.width + 30, height: viewport.height + 50 });
  await expect(page.locator(".navigation-dialog")).toHaveAttribute("data-state", "open");
  await expect(page.locator(".navigation-surface")).toHaveCSS("clip-path", "none");
  const destination = page.locator(".navigation-list a").nth(1);
  const href = await destination.getAttribute("href");
  await destination.click();
  await expect.poll(() => new URL(page.url()).pathname).toBe(href);
  await expect(page.locator(".navigation-dialog")).toBeHidden();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  expect(await page.evaluate(() => document.documentElement.style.overflowY)).toBe("");
});

test("page content stays stationary throughout reveal and restores its scrollbar settings", async ({ page }) => {
  const positions = () => page.evaluate(() => ({
    layoutWidth: document.documentElement.getBoundingClientRect().width,
    elements: [".hero-content", ".hero-heading", ".hero-description", ".hero-actions",
      ".site-header .site-brand", ".site-header .language-switch", ".manifesto-copy", ".restaurant-copy"]
      .map((selector) => {
        const rect = document.querySelector(selector)!.getBoundingClientRect();
        return { left: rect.left, width: rect.width };
      }),
  }));
  for (const previousGutter of ["", "stable", "stable both-edges"]) {
    await page.evaluate((value) => { document.documentElement.style.scrollbarGutter = value; }, previousGutter);
    const before = await positions();
    const assertStationary = async () => {
      const current = await positions();
      expect(current.layoutWidth).toBe(before.layoutWidth);
      current.elements.forEach((rect, index) => {
        expect(rect.left).toBeCloseTo(before.elements[index].left, 1);
        expect(rect.width).toBeCloseTo(before.elements[index].width, 1);
      });
    };
    await page.locator(".site-header .menu-toggle").evaluate((button) => {
      (button as HTMLButtonElement).click();
      const animation = document.querySelector(".navigation-surface")!.getAnimations()[0];
      animation.pause();
      animation.currentTime = 250;
    });
    await expect(page.locator(".navigation-dialog")).toHaveAttribute("data-state", "opening");
    await assertStationary();
    await page.locator(".navigation-surface").evaluate((el) => el.getAnimations()[0].finish());
    await expect(page.locator(".navigation-dialog")).toHaveAttribute("data-state", "open");
    await assertStationary();
    await page.locator(".navigation-dialog-header .menu-toggle").evaluate((button) => {
      (button as HTMLButtonElement).click();
      const animation = document.querySelector(".navigation-surface")!.getAnimations()[0];
      animation.pause();
      animation.currentTime = 250;
    });
    await expect(page.locator(".navigation-dialog")).toHaveAttribute("data-state", "closing");
    await assertStationary();
    await page.locator(".navigation-surface").evaluate((el) => el.getAnimations()[0].finish());
    await expect(page.locator(".navigation-dialog")).toBeHidden();
    await assertStationary();
    expect(await page.evaluate(() => document.documentElement.style.scrollbarGutter)).toBe(previousGutter);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
    expect(await page.evaluate(() => document.documentElement.style.overflowY)).toBe("");
  }
});

test("native scrollbar remains visible while only the menu can scroll", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => { document.documentElement.style.overflowY = "auto"; });
  const before = await page.evaluate(() => ({
    overflowY: document.documentElement.style.overflowY,
    height: document.documentElement.scrollHeight,
    gutter: innerWidth - document.documentElement.clientWidth,
  }));
  await page.locator(".site-header .menu-toggle").click();
  await expect(page.locator(".navigation-dialog")).toHaveAttribute("data-state", "open");
  await expect(page.locator("html")).toHaveCSS("overflow-y", "scroll");
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(before.height);
  expect(await page.evaluate(() => innerWidth - document.documentElement.clientWidth)).toBe(before.gutter);
  await page.mouse.move(200, 200);
  await page.mouse.wheel(0, 400);
  await page.keyboard.press("PageDown");
  await page.evaluate(() => window.scrollTo({ top: 200, behavior: "instant" }));
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);

  await page.setViewportSize({ width: 393, height: 480 });
  await page.mouse.move(200, 300);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.locator(".navigation-dialog").evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.locator(".navigation-dialog").evaluate((el) => { el.scrollTop = el.scrollHeight; });
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);

  await page.keyboard.press("Escape");
  await expect(page.locator(".navigation-dialog")).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.style.overflowY)).toBe(before.overflowY);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
});
