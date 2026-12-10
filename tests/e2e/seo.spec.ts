import { expect, test } from "@playwright/test";

const site = "https://www.dortnalurla.com";

test("search crawlers can read the localized canonical pages and sitemap", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain(`Sitemap: ${site}/sitemap.xml`);

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  expect(xml).not.toMatch(/<loc>[^<]*(\/admin|\/yasal\/|\/en\/legal\/)/);

  for (const [tr, en] of [["/menu", "/en/menu"], ["/etkinlikler", "/en/events"]]) {
    for (const path of [tr, en]) {
      expect(xml).toContain(`<loc>${site}${path}</loc>`);
      const response = await request.get(path, { headers: { "User-Agent": "Googlebot" } });
      expect(response.ok()).toBe(true);
      const html = await response.text();
      expect(html).toContain(`rel="canonical" href="${site}${path}"`);
      expect(html).toContain(`hrefLang="tr" href="${site}${tr}"`);
      expect(html).toContain(`hrefLang="en" href="${site}${en}"`);
      expect(html).toContain('name="robots" content="index, follow');
    }
  }

  const menu = await request.get("/menu", { headers: { "User-Agent": "OAI-SearchBot" } });
  expect(menu.ok()).toBe(true);
  expect(await menu.text()).toContain("Taş Fırında Pizza");
});

test("the homepage identifies Dörtnal and old published links redirect", async ({ request }) => {
  const home = await request.get("/");
  const html = await home.text();
  const json = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1];
  const graph = JSON.parse(json!)["@graph"];
  expect(graph).toEqual(expect.arrayContaining([
    expect.objectContaining({ "@type": "WebSite", name: "Dörtnal" }),
    expect.objectContaining({
      "@type": "Restaurant",
      name: "Dörtnal",
      address: expect.objectContaining({ streetAddress: "Dere Sk. No.20" }),
      menu: `${site}/menu`,
      openingHoursSpecification: [
        ["Monday", "00:00", "00:00"],
        ["Tuesday", "14:00", "23:00"],
        ["Wednesday", "14:00", "00:00"],
        ["Thursday", "14:00", "23:00"],
        ["Friday", "13:00", "01:00"],
        ["Saturday", "13:00", "01:00"],
        ["Sunday", "13:00", "23:00"],
      ].map(([dayOfWeek, opens, closes]) => ({
        "@type": "OpeningHoursSpecification", dayOfWeek, opens, closes,
      })),
    }),
  ]));

  for (const [oldPath, newPath] of [["/etkinlikprogrami", "/etkinlikler"], ["/dortnalinhikayesi", "/hikayemiz"], ["/iletisim", "/rezervasyon"]]) {
    const redirect = await request.get(oldPath, { maxRedirects: 0 });
    expect(redirect.status()).toBe(308);
    expect(new URL(redirect.headers().location, redirect.url()).pathname).toBe(newPath);
  }
});
