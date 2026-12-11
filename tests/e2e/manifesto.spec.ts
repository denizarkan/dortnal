import { expect, test } from "@playwright/test";
import en from "../../src/i18n/locales/en.json" with { type: "json" };
import tr from "../../src/i18n/locales/tr.json" with { type: "json" };

test.use({ javaScriptEnabled: false });

for (const [route, messages, storyUrl] of [["/", tr, "/hikayemiz"], ["/en", en, "/en/our-story"]] as const) {
  test("localized manifesto is available without JavaScript on " + route, async ({ page }) => {
    await page.goto(route);
    const section = page.locator('section[aria-labelledby="manifesto-heading"]');
    await expect(section.getByRole("heading")).toHaveText(messages.Manifesto.eyebrow);
    await expect(section.locator("p")).toHaveText([messages.Manifesto.heading, messages.Manifesto.description]);
    await expect(section.getByRole("img", { name: messages.Homepage.facadeAlt })).toBeVisible();
    await expect(section.getByRole("link", { name: messages.Navigation.story })).toHaveAttribute("href", storyUrl);
  });
}
