import { expect, test } from "@playwright/test";
import en from "../../src/i18n/locales/en.json" with { type: "json" };
import tr from "../../src/i18n/locales/tr.json" with { type: "json" };

for (const [url, messages] of [["/etkinlikler", tr], ["/en/events", en]] as const) {
  test(`${url}: the agenda groups framed event cards by month and opens the dated detail page`, async ({ page, isMobile }) => {
    await page.setViewportSize(isMobile ? { width: 393, height: 851 } : { width: 1440, height: 900 });
    await page.goto(url);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(messages.Navigation.events);
    const agenda = page.getByRole("region", { name: messages.Events.title, exact: true });
    await expect(agenda.getByRole("heading", { name: messages.Events.title, exact: true })).toHaveCount(0);
    const cards = agenda.getByRole("article");
    const initialCount = await cards.count();
    expect(initialCount).toBeGreaterThan(0);
    await expect(cards.first().locator("img, video")).toBeVisible();
    await expect(cards.first().locator("img, video")).toHaveCSS("object-fit", "cover");
    expect(await agenda.evaluate(el => el.closest('[class*="__frame"] > [class*="__contentWidth"]') !== null)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

    await page.locator(".site-header .menu-toggle").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();

    await expect(agenda.locator("select")).toHaveCount(0);
    const groups = await agenda.locator('section[aria-labelledby^="agenda-month-"]').evaluateAll(sections => sections.map(section => ({
      month: section.getAttribute("aria-labelledby")!.replace("agenda-month-", ""),
      dates: [...section.querySelectorAll<HTMLAnchorElement>("article a")].map(link =>
        new URL(link.href).searchParams.get("date")
      ),
    })));
    expect(groups.length).toBeGreaterThan(0);
    const months = groups.map(group => group.month);
    expect(months).toEqual([...new Set(months)].sort());
    for (const { month, dates } of groups) {
      expect(dates.length).toBeGreaterThan(0);
      expect(dates.every(date => date?.startsWith(month))).toBe(true);
      expect(dates).toEqual([...dates].sort());
    }

    const card = cards.first().getByRole("link");
    const href = await card.getAttribute("href");
    const title = await card.getByRole("heading", { level: 3 }).textContent();
    await card.click();
    await expect(page).toHaveURL(href!);
    const detail = page.getByRole("article", { name: title!, exact: true });
    await expect(detail.getByRole("heading", { level: 1 })).toHaveText(title!);
    await expect(detail.locator("img, video")).toBeVisible();
    await expect(detail.locator("dl dt")).toHaveText([messages.Events.dateLabel, messages.Events.timeLabel]);
    const reservation = detail.getByRole("link", { name: messages.Events.reservation });
    await expect(reservation).toBeVisible();
    await expect(reservation).toHaveCSS("text-transform", "uppercase");
    expect(await reservation.evaluate(link => link.getBoundingClientRect().height)).toBeGreaterThanOrEqual(56);
    expect(await detail.evaluate(el => el.closest('[class*="__frame"]') !== null)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator("#event-content").getByRole("link", { name: messages.Events.all, exact: true }).first().click();
    await expect(page).toHaveURL(url);
  });
}
