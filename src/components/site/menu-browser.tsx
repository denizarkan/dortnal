"use client";
import staticImageLoader from "@/lib/static-image-loader";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Beer, Blend, Cherry, CloudFog, Coffee, CupSoda, Drumstick, Fence, FlameKindling,
  Flower2, GlassWater, Grape, Landmark, Martini, Milk, Mountain,
  Pizza, Salad, Sandwich, Search, Soup, Sparkles, UtensilsCrossed, Wheat, Wine,
  type LucideIcon,
} from "lucide-react";
import { menuText, type MenuState, type PriceOption } from "@/lib/menu/model";
import { createMenuNavigation } from "@/lib/menu/navigation";
import { formatPrice } from "@/lib/events/model";
import styles from "./menu.module.css";
import { Barrel, BottleWine, MirrorRound, TubeLotion } from "@/components/ui/menu-icons";
import { DrinkTable } from "./drink-table";

const categoryIcons: Record<string, LucideIcon> = {
  "Alkolsüz İçecekler": Coffee,
  "Biralar": Beer,
  "Viskiler": Barrel,
  "Şaraplar": Wine,
  "Girizgah": Soup,
  "Soğuk Mezeler": Salad,
  "Atıştırmalık": Sandwich,
  "Ara Sıcak": Soup,
  "Bahçeden": Fence,
  "Eşlikçiler": Drumstick,
  "Odun Ateşinde": FlameKindling,
  "Taş Fırında Pizza": Pizza,
  "Tatlı & Meyve": Cherry,
  "Tatlı - Meyve": Cherry,
  "Soğuk İçecekler": GlassWater,
  "Taze İçecekler": CupSoda,
  "Taze Hazırlanan İçecekler": CupSoda,
  "Sıcak İçecekler": Coffee,
  "Cult Cocktails": Martini,
  "Kült Kokteyller": Martini,
  "Taze Fıçı Biralar": Beer,
  "Şişe Bira": Beer,
  "Rakılar": GlassWater,
  "Kırmızı Şaraplar": Wine,
  "Beyaz Şaraplar": Grape,
  "Rose & Blush": Flower2,
  "Köpüren": Sparkles,
  "Shots": TubeLotion,
  "Shotlar": TubeLotion,
  "Gin & Vodka": Martini,
  "Gin": Milk,
  "Cinler": Milk,
  "Vodka": MirrorRound,
  "Votkalar": MirrorRound,
  "Cognac": BottleWine,
  "Konyaklar": BottleWine,
  "Kadeh Şaraplar": Wine,
  "Smoky & Peaty": CloudFog,
  "Japanese Whisky": Landmark,
  "Single Malts Scotch": Mountain,
  "Blended Scotch": Blend,
  "Bourbon & Tennessee": Wheat,
};

export function MenuBrowser({ menu, locale }: { menu: MenuState; locale: string }) {
  const t = useTranslations("Menu");
  const [group, setGroup] = useState<"food" | "drinks">("food");
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const browserRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const browser = browserRef.current;
    const sticky = stickyRef.current;
    if (!browser || !sticky) return;
    // Wrapped categories must stay clear of the sticky controls after a jump.
    const updateHeight = () => browser.style.setProperty("--menu-sticky-height", `${sticky.getBoundingClientRect().height}px`);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(sticky);
    return () => observer.disconnect();
  }, []);
  const categoryItems = (categoryId: string) => menu.items.filter(item => item.categoryId === categoryId && `${menuText(item, locale).name} ${menuText(item, locale).description}`.toLocaleLowerCase(locale).includes(query.toLocaleLowerCase(locale)));
  const categories = menu.categories.filter(category => category.group === group && categoryItems(category.id).length);
  const navigationItems = createMenuNavigation(categories, locale);
  const activeCategory = categories.find(category => category.id === selectedCategory)?.id ?? categories[0]?.id;
  useEffect(() => {
    const browser = browserRef.current;
    const sticky = stickyRef.current;
    const panel = browser?.querySelector<HTMLElement>(`#menu-panel-${group}`);
    if (!browser || !sticky || !panel) return;
    const sections = Array.from(panel.querySelectorAll<HTMLElement>("section[id^='category-']"));
    let frame = 0;

    function updateActiveCategory() {
      frame = 0;
      if (!sticky) return;
      const activationLine = sticky.getBoundingClientRect().bottom + 8;
      let active: HTMLElement | undefined = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top > activationLine) break;
        active = section;
      }
      // A short final category may never reach the sticky navigation's edge.
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        active = sections.at(-1);
      }
      setSelectedCategory(active?.id.slice("category-".length) ?? null);
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(updateActiveCategory);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(sticky);
    observer.observe(browser);
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [group, query, menu, locale]);
  const options = (prices: PriceOption[], extra = false) => <dl className={styles.prices}>{prices.map((option, index) => <div key={index}><dt>{locale === "en" ? option.labelEn : option.labelTr}</dt><dd>{extra ? "+" : ""}{formatPrice(option.priceKurus, locale)}</dd></div>)}</dl>;
  return <div className={styles.browser} ref={browserRef}>
    <div className={styles.sticky} ref={stickyRef}>
      <div className={styles.controls}><div className={styles.tabs} role="tablist" aria-label={t("title")}>{(["food", "drinks"] as const).map(section => <button id={`menu-tab-${section}`} type="button" role="tab" tabIndex={group === section ? 0 : -1} aria-selected={group === section} aria-controls={`menu-panel-${section}`} key={section} onClick={() => setGroup(section)} onKeyDown={event => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === "Home" ? "food" : event.key === "End" ? "drinks" : group === "food" ? "drinks" : "food";
        setGroup(next); document.getElementById(`menu-tab-${next}`)?.focus();
      }}>{t(section)}</button>)}</div><label className={styles.search}><Search size={18} /><input type="search" aria-label={t("search")} placeholder={t("search")} value={query} onChange={event => setQuery(event.target.value)} /></label></div>
      <nav key={group} className={styles.categoryNav} aria-label={t("categoryNavigation")}>
        {navigationItems.map(entry => {
          const name = entry.name;
          const Icon = categoryIcons[entry.iconName] ?? (group === "food" ? UtensilsCrossed : GlassWater);
          return <a
            href={`#category-${entry.targetId}`}
            key={entry.id}
            aria-label={name}
            title={name}
            aria-current={activeCategory && entry.categoryIds.includes(activeCategory) ? "location" : undefined}
            onClick={() => setSelectedCategory(entry.targetId)}
          >
            <Icon className={styles.categoryIcon} size={28} strokeWidth={1.5} aria-hidden="true" />
            <span className={styles.categoryLabel}>{name}</span>
          </a>;
        })}
      </nav>
    </div>
    {(["food", "drinks"] as const).map(section => <div id={`menu-panel-${section}`} role="tabpanel" tabIndex={0} aria-labelledby={`menu-tab-${section}`} hidden={group !== section} className={styles.group} key={section}>
      {!menu.categories.some(category => category.group === section && categoryItems(category.id).length) && <p className={styles.empty}>{t(query ? "noResults" : "empty")}</p>}
      {menu.categories.filter(category => category.group === section).map(category => {
        const items = categoryItems(category.id);
        if (!items.length) return null;
        const text = menuText(category, locale);
        const note = locale === "en" ? category.noteEn : category.noteTr;
        return <section id={`category-${category.id}`} className={styles.category} key={category.id}>
          <header className={styles.categoryHeader}><div><h2 id={`category-heading-${category.id}`}>{text.name}</h2>{text.description && <p>{text.description}</p>}</div></header>
          {section === "drinks" && <DrinkTable items={items} allItems={menu.items.filter(item => item.categoryId === category.id)} locale={locale} headingId={`category-heading-${category.id}`} itemHeading={t("itemHeading")} priceHeading={t("priceHeading")} extrasHeading={t("extras")} omitUnlabelledColumn={category.nameTr === "Şişe Bira"} />}
          <div className={section === "food" ? styles.foodGrid : styles.drinkList}>{items.map(item => {
            const content = menuText(item, locale);
            return <article className={section === "food" ? styles.foodCard : styles.drinkRow} key={item.id}>
              {item.imageUrl && <div className={styles.photo}>{/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={staticImageLoader({ src: item.imageUrl, width: 640 })} alt={content.name} width={600} height={600} loading="lazy" decoding="async" />
              </div>}
              <div className={styles.itemCopy}><h3>{content.name}</h3>{content.description && <p>{content.description}</p>}</div>
              <div className={styles.itemPrices}>{options(item.variants)}{item.extras.length > 0 && <div className={styles.extras}><h4>{t("extras")}</h4>{options(item.extras, true)}</div>}</div>
            </article>;
          })}</div>
          {note && <p className={styles.categoryNote}>{note}</p>}
        </section>;
      })}
    </div>)}
    <footer className={styles.footer}><p>{t("note")}</p><p>{t("sourceNote")}</p><p>{t("allergyNote")}</p><p><a href="/assets/menus/menu-allergens-nutrition.pdf" target="_blank" rel="noopener noreferrer">{t("allergenGuide")}</a></p></footer>
  </div>;
}
