import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DrinkTable } from "../../src/components/site/drink-table";
import { createSourceMenu } from "../../src/lib/menu/source";
import { formatPrice } from "../../src/lib/events/model";

const source = createSourceMenu();
const labels = { headingId: "category-heading", itemHeading: "Item", priceHeading: "Price", extrasHeading: "Extras" };

describe("shared drink tables", () => {
  it("omits the generic bottled-beer price column while retaining snack prices", () => {
    const category = source.categories.find(category => category.nameTr === "Şişe Bira")!;
    const items = source.items.filter(item => item.categoryId === category.id);
    const html = renderToStaticMarkup(<DrinkTable {...labels} locale="tr" items={items} allItems={items} omitUnlabelledColumn />);
    const headers = [...html.matchAll(/<th scope="col">([^<]*)<\/th>/g)].map(match => match[1]);
    expect(headers).toEqual(["33 cl", "35 cl", "44 cl", "50 cl"]);
    for (const item of items.filter(item => !item.variants[0].labelTr)) {
      expect(html).toContain(`<h3>${item.nameTr}</h3>`);
      expect(html).toContain(`<span>${formatPrice(item.variants[0].priceKurus, "tr")}</span>`);
    }
  });
  it.each(["tr", "en"])("aligns a bottle-only drink under its actual size in %s, including filtered results", locale => {
    const category = source.categories.find(category => category.nameTr === "Blended Scotch")!;
    const items = source.items.filter(item => item.categoryId === category.id);
    const bottle = items.find(item => item.nameTr === "Chivas Regal Extra")!;
    const html = renderToStaticMarkup(<DrinkTable {...labels} locale={locale} items={[bottle]} allItems={items} />);
    const headers = [...html.matchAll(/<th scope="col">([^<]*)<\/th>/g)].map(match => match[1]);
    expect(headers).toEqual(["6 cl", "12 cl", "35 cl", "70 cl"]);
    const cells = [...html.matchAll(/<td>(.*?)<\/td>/g)].map(match => match[1]);
    expect(cells).toEqual(["", "", formatPrice(bottle.variants[0].priceKurus, locale), ""]);
    expect(html.match(/<tr/g)).toHaveLength(2);
  });

  it.each(["tr", "en"])("preserves every drink, serving price, description and extra in %s", locale => {
    for (const category of source.categories.filter(category => category.group === "drinks")) {
      const items = source.items.filter(item => item.categoryId === category.id);
      const html = renderToStaticMarkup(<DrinkTable {...labels} locale={locale} items={items} allItems={items} />);
      expect(html.match(/<table\b/g)).toHaveLength(1);
      const prices = items.flatMap(item => [...item.variants, ...item.extras]);
      expect(html.match(/<td[^>]*>[^<]+<\/td>|<dd>/g)).toHaveLength(prices.length);
      for (const item of items) {
        const name = locale === "en" ? item.nameEn : item.nameTr;
        const escaped = name.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");
        expect(html).toContain(`<h3>${escaped}</h3>`);
        for (const option of [...item.variants, ...item.extras]) expect(html).toContain(formatPrice(option.priceKurus, locale));
      }
    }
  });
});
