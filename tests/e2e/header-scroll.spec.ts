import { expect, test, type Page } from "@playwright/test";

async function scrollPastHero(page: Page) {
  const bottom = await page.locator(".hero").evaluate((element) => element.getBoundingClientRect().bottom + window.scrollY);
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), bottom + 550);
  await expect(page.locator(".site-header")).toHaveAttribute("data-scroll", "hidden");
}

async function revealHeader(page: Page) {
  await page.evaluate(() => window.scrollBy({ top: -150, behavior: "instant" }));
  await expect(page.locator(".site-header")).toHaveAttribute("data-scroll", "visible");
  await expect(page.locator(".site-header")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
}

test("header controls adapt to light and dark sections without changing the logo or menu", async ({ page }) => {
  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const header = page.locator(".site-header");
  const menu = header.locator(".menu-toggle");
  const languages = header.locator(".language-switch");
  const colors = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    return { dark: style.getPropertyValue("--text-primary").trim(), light: style.getPropertyValue("--text-inverse").trim() };
  });
  // Resolve tokens through the browser rather than duplicating the palette in the test.
  const resolved = await page.evaluate(({ dark, light }) => {
    const probe = document.createElement("span");
    document.body.append(probe);
    probe.style.color = dark;
    const darkColor = getComputedStyle(probe).color;
    probe.style.color = light;
    const lightColor = getComputedStyle(probe).color;
    probe.remove();
    return { dark: darkColor, light: lightColor };
  }, colors);

  for (const [section, background, color] of [
    [".manifesto-intro", "light", resolved.dark],
    [".restaurant-section", "dark", resolved.light],
  ]) {
    const top = await page.locator(section).evaluate(element => element.getBoundingClientRect().top + scrollY);
    await page.evaluate(top => window.scrollTo({ top: top + 200, behavior: "instant" }), top);
    await expect(header).toHaveAttribute("data-scroll", "hidden");
    await revealHeader(page);
    await expect(menu).toHaveAttribute("data-background", background);
    await expect(languages).toHaveAttribute("data-background", background);
    await expect(menu).toHaveCSS("color", color);
    await expect(languages.locator("a[aria-current]")).toHaveCSS("color", color);
    await expect(header.locator(".site-brand img")).toHaveCSS("filter", "none");
  }

  // A light section must not carry its dark control colors into the modal.
  const top = await page.locator(".manifesto-intro").evaluate(element => element.getBoundingClientRect().top + scrollY);
  await page.evaluate(top => window.scrollTo({ top: top + 200, behavior: "instant" }), top);
  await page.evaluate(() => window.scrollBy({ top: 20, behavior: "instant" }));
  await revealHeader(page);
  await menu.click();
  await expect(page.locator(".navigation-dialog .menu-toggle")).toHaveCSS("color", resolved.light);
  await page.keyboard.press("Escape");
  await expect(page.locator(".navigation-dialog")).toBeHidden();
});

test("scrolling up reveals the header and matching hero blur; scrolling down hides them", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const header = page.locator(".site-header");
  await expect(header).toHaveCSS("position", "absolute");
  await expect(page.locator(".hero-shade")).toHaveCSS("background-image", "none");
  await scrollPastHero(page);
  await expect(header).toBeHidden();
  expect(await header.evaluate((element) => (element as HTMLElement).inert)).toBe(true);
  await revealHeader(page);
  await expect(header).toHaveCSS("position", "fixed");
  await expect(header).toHaveCSS("opacity", "1");
  expect((await header.boundingBox())!.y).toBeCloseTo(0, 0);
  await expect(header.locator(".site-brand")).toBeInViewport();
  await expect(header.locator(".language-switch")).toBeInViewport();
  const shade = header.locator(".site-header-shade");
  await expect(shade).toBeVisible();
  await expect(shade).toHaveCSS("background-image", "none");
  expect((await shade.boundingBox())!.height).toBeGreaterThan((await header.boundingBox())!.height);
  // The header sits above later page sections, so its controls can receive clicks.
  expect(await header.locator(".site-brand").evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2));
  })).toBe(true);
  const before = await page.evaluate(() => window.scrollY);
  await page.evaluate(() => window.scrollBy({ top: 180, behavior: "instant" }));
  await expect(header).toHaveAttribute("data-scroll", "hidden");
  await expect(header).toBeHidden();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(before);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(header).not.toHaveAttribute("data-scroll");
  await expect(header).toHaveCSS("position", "absolute");
  await expect(header).toBeVisible();
  await expect(shade).toBeHidden();
});

test("the blur remains active throughout the header reveal", async ({ page }) => {
  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const expectedBlur = await page.locator(".hero-shade").evaluate(element => getComputedStyle(element, "::before").backdropFilter);
  expect(expectedBlur).toMatch(/^blur\([\d.]+px\)$/);
  await scrollPastHero(page);
  const header = page.locator(".site-header");
  await expect(header).toBeHidden();
  await page.evaluate(() => window.scrollBy({ top: -150, behavior: "instant" }));
  await expect(header).toHaveAttribute("data-scroll", "visible");
  const frames = await header.evaluate((element) => {
    const animation = element.getAnimations().find((item) => (item as CSSTransition).transitionProperty === "transform");
    if (!animation) throw new Error("Header reveal animation did not start");
    animation.pause();
    const shade = element.querySelector(".site-header-shade")!;
    const frames = [90, 180, 270].map((time) => {
      animation.currentTime = time;
      return {
        opacity: getComputedStyle(element).opacity,
        shadeOpacity: getComputedStyle(shade).opacity,
        blur: getComputedStyle(shade, "::before").backdropFilter,
        top: element.getBoundingClientRect().top,
      };
    });
    animation.finish();
    return frames;
  });
  for (const frame of frames) {
    expect(frame.opacity).toBe("1");
    expect(frame.shadeOpacity).toBe("1");
    expect(frame.blur).toBe(expectedBlur);
    expect(frame.top).toBeLessThan(0);
  }
  expect(frames[2].top).toBeGreaterThan(frames[0].top);
});

test("the scroll-down exit keeps the header visible through its early frames", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await scrollPastHero(page);
  expect(await page.locator(".site-header").evaluate(element => getComputedStyle(element).visibility)).toBe("hidden");
  await revealHeader(page);
  const header = page.locator(".site-header");
  await page.evaluate(() => window.scrollBy({ top: 180, behavior: "instant" }));
  await expect(header).toHaveAttribute("data-scroll", "hidden");
  const frames = await header.evaluate(element => {
    const animation = element.getAnimations().find(item => (item as CSSTransition).transitionProperty === "transform");
    if (!animation) throw new Error("Header exit animation did not start");
    animation.pause();
    const frames = [45, 90, 180, 270].map(time => {
      animation.currentTime = time;
      const bounds = element.getBoundingClientRect();
      return { top: bounds.top, bottom: bounds.bottom, height: bounds.height, visibility: getComputedStyle(element).visibility };
    });
    animation.finish();
    return frames;
  });
  expect(frames[0].top, JSON.stringify(frames)).toBeGreaterThan(-frames[0].height / 2);
  expect(frames[1].bottom, JSON.stringify(frames)).toBeGreaterThan(0);
  expect(frames[1].visibility).toBe("visible");
  expect(frames[3].top).toBeLessThan(frames[0].top);
  await expect(header).toBeHidden();
});

test("the returning header opens the menu without moving the page and restores focus on close", async ({ page }) => {
  await page.goto("/");
  await scrollPastHero(page);
  await revealHeader(page);
  const position = await page.evaluate(() => window.scrollY);
  const trigger = page.locator(".site-header .menu-toggle");
  await trigger.click();
  const dialog = page.locator(".navigation-dialog");
  await expect(dialog).toHaveAttribute("data-state", "open");
  await page.mouse.wheel(0, 200);
  expect(await page.evaluate(() => window.scrollY)).toBe(position);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(position);
});

test("the English header respects reduced motion and preserves navigation after scrolling", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await scrollPastHero(page);
  await revealHeader(page);
  const header = page.locator(".site-header");
  await expect(header).toHaveCSS("transition-duration", "0s");
  await header.locator(".menu-toggle").click();
  const dialog = page.locator(".navigation-dialog");
  await expect(dialog).toHaveAttribute("data-state", "open");
  await dialog.locator(".navigation-list a[href='/en/menu']").click();
  await expect(page).toHaveURL(/\/en\/menu$/);
  await expect(page.locator(".site-header")).not.toHaveAttribute("data-scroll");
  await expect(page.locator(".site-header")).toHaveCSS("position", "relative");
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
});
