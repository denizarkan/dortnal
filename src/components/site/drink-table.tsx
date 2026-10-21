import { Fragment, type CSSProperties } from "react";
import staticImageLoader from "@/lib/static-image-loader";
import type { MenuItem, PriceOption } from "@/lib/menu/model";
import { menuText } from "@/lib/menu/model";
import { formatPrice } from "@/lib/events/model";
import styles from "./menu.module.css";

function keyedOptions(options: PriceOption[]) {
  const counts = new Map<string, number>();
  return options.map(option => {
    const label = JSON.stringify([option.labelTr, option.labelEn]);
    const count = counts.get(label) ?? 0;
    counts.set(label, count + 1);
    return { key: `${label}:${count}`, option };
  });
}

function servingVolume(option: PriceOption) {
  const match = (option.labelTr || option.labelEn).match(/(\d+(?:[.,]\d+)?)\s*(ml|cl|l)\b/i);
  return match ? Number(match[1].replace(",", ".")) * ({ ml: 1, cl: 10, l: 1000 }[match[2].toLowerCase()] ?? 1) : -1;
}

export function DrinkTable({ items, allItems, locale, headingId, itemHeading, priceHeading, extrasHeading, omitUnlabelledColumn = false }: {
  items: MenuItem[]; allItems: MenuItem[]; locale: string; headingId: string;
  itemHeading: string; priceHeading: string; extrasHeading: string;
  omitUnlabelledColumn?: boolean;
}) {
  const columns = [...new Map(allItems.flatMap(item => keyedOptions(item.variants)).map(column => [column.key, column])).values()]
    .filter(({ option }) => !omitUnlabelledColumn || option.labelTr || option.labelEn)
    .sort((a, b) => servingVolume(a.option) - servingVolume(b.option));
  return <div className={styles.drinkTableWrap}>
    <table className={styles.drinkTable} aria-labelledby={headingId} data-wide={columns.length > 4 || undefined} style={{ "--serving-columns": columns.length } as CSSProperties}>
      <colgroup><col className={styles.drinkNameColumn} />{columns.map(column => <col key={column.key} />)}</colgroup>
      <thead><tr>
        <th scope="col"><span className="sr-only">{itemHeading}</span></th>
        {columns.map(({ key, option }) => <th scope="col" key={key}>{(locale === "en" ? option.labelEn : option.labelTr) || priceHeading}</th>)}
      </tr></thead>
      <tbody>{items.map(item => {
        const text = menuText(item, locale);
        const prices = new Map(keyedOptions(item.variants).map(({ key, option }) => [key, option]));
        const standalonePrice = omitUnlabelledColumn && item.variants.length === 1 && !item.variants[0].labelTr && !item.variants[0].labelEn ? item.variants[0] : null;
        return <Fragment key={item.id}>
          <tr data-has-extras={item.extras.length > 0 || undefined}>
            <th scope="row" colSpan={standalonePrice ? columns.length + 1 : undefined}><div className={standalonePrice ? styles.standaloneDrinkPrice : undefined}><div className={styles.drinkIdentity}>
              {item.imageUrl && <div className={styles.photo}>{/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={staticImageLoader({ src: item.imageUrl, width: 640 })} alt={text.name} width={600} height={600} loading="lazy" decoding="async" />
              </div>}
              <div className={styles.itemCopy}><h3>{text.name}</h3>{text.description && <p>{text.description}</p>}</div>
            </div>{standalonePrice && <span>{formatPrice(standalonePrice.priceKurus, locale)}</span>}</div></th>
            {!standalonePrice && columns.map(column => <td key={column.key}>{prices.has(column.key) ? formatPrice(prices.get(column.key)!.priceKurus, locale) : null}</td>)}
          </tr>
          {item.extras.length > 0 && <tr className={styles.drinkExtrasRow}>
            <th scope="row"><span className="sr-only">{text.name} — {extrasHeading}</span></th>
            <td colSpan={columns.length}><div className={styles.extras}>
              <h4>{extrasHeading}</h4>
              <dl className={styles.prices}>{item.extras.map((option, index) => <div key={index}><dt>{locale === "en" ? option.labelEn : option.labelTr}</dt><dd>+{formatPrice(option.priceKurus, locale)}</dd></div>)}</dl>
            </div></td>
          </tr>}
        </Fragment>;
      })}</tbody>
    </table>
  </div>;
}
