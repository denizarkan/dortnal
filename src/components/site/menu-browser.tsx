"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { menuText, type MenuCategory, type MenuState, type PriceOption } from "@/lib/menu/model";
import { createMenuSections, menuCategoryLanguage, menuCategoryName } from "@/lib/menu/navigation";
import { siteContentImageSizes } from "@/lib/site-layout";
import { formatPrice } from "@/lib/events/model";
import styles from "./menu.module.css";
import { AllergenGuide } from "./allergen-guide";
import { DrinkTable } from "./drink-table";

export function MenuBrowser({ menu, locale }: { menu: MenuState; locale: string }) {
  const t = useTranslations("Menu");
  const [group, setGroup] = useState<"food" | "drinks">("food");
  const otherGroup = group === "food" ? "drinks" : "food";
  const [query, setQuery] = useState("");
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [navigationPosition, setNavigationPosition] = useState({ overflow: false, previous: false, next: false });
  const browserRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const browser = browserRef.current;
    const sticky = stickyRef.current;
    const searchWrap = searchWrapRef.current;
    if (!browser || !sticky) return;
    const updateHeight = () => {
      const active = sticky.getBoundingClientRect().height > 0 ? sticky : searchWrap;
      browser.style.setProperty("--menu-sticky-height", `${active?.getBoundingClientRect().height ?? 0}px`);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(sticky);
    if (searchWrap) observer.observe(searchWrap);
    return () => observer.disconnect();
  }, []);
  const categoryItems = (categoryId: string) => menu.items.filter(item => item.categoryId === categoryId && `${menuText(item, locale).name} ${menuText(item, locale).description}`.toLocaleLowerCase(locale).includes(query.toLocaleLowerCase(locale)));
  const visibleCategories = menu.categories.filter(category => categoryItems(category.id).length);
  const sections = {
    food: createMenuSections(visibleCategories, "food", locale, menu.mainCategories),
    drinks: createMenuSections(visibleCategories, "drinks", locale, menu.mainCategories),
  };
  const navigationItems = sections[group];
  const activeSection = navigationItems.find(entry => entry.id === selectedSection)?.id ?? navigationItems[0]?.id;

  useEffect(() => {
    const nav = navigationRef.current;
    const container = nav?.parentElement;
    if (!nav || !container) return;

    const measure = () => {
      // Measure against the space available before the arrow buttons are shown.
      const overflow = nav.scrollWidth > container.clientWidth + 1;
      const previous = nav.scrollLeft > 1;
      const next = nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 1;
      setNavigationPosition(current =>
        current.overflow === overflow && current.previous === previous && current.next === next
          ? current
          : { overflow, previous, next }
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(nav);
    for (const link of nav.children) observer.observe(link);
    nav.addEventListener("scroll", measure, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      nav.removeEventListener("scroll", measure);
    };
  }, [group, query, menu, locale]);

  useEffect(() => {
    const nav = navigationRef.current;
    const link = nav?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!nav || !link) return;
    const { left, right } = link.getBoundingClientRect();
    const viewport = nav.getBoundingClientRect();
    if (left < viewport.left) nav.scrollLeft += left - viewport.left;
    else if (right > viewport.right) nav.scrollLeft += right - viewport.right;
  }, [group, activeSection, navigationPosition.overflow]);

  function pageCategories(direction: "previous" | "next") {
    const nav = navigationRef.current;
    if (!nav) return;
    const viewport = nav.getBoundingClientRect();
    const links = Array.from(nav.children);
    const target = direction === "previous"
      ? links.findLast(link => link.getBoundingClientRect().left < viewport.left - 1)
      : links.find(link => link.getBoundingClientRect().right > viewport.right + 1);
    if (target) {
      nav.scrollBy({ left: target.getBoundingClientRect().left - viewport.left });
    }
  }

  function switchGroup() {
    const sticky = stickyRef.current && stickyRef.current.getBoundingClientRect().height > 0 ? stickyRef.current : searchWrapRef.current;
    const browser = browserRef.current;
    if (sticky && browser) {
      const menuTop = browser.getBoundingClientRect().top;
      const stickyTop = parseFloat(getComputedStyle(sticky).top) || 0;
      if (menuTop < stickyTop) window.scrollBy({ top: menuTop - stickyTop, behavior: "instant" });
    }
    setSelectedSection(null);
    setGroup(otherGroup);
  }
  useEffect(() => {
    const browser = browserRef.current;
    const sticky = stickyRef.current;
    const searchWrap = searchWrapRef.current;
    const panel = browser?.querySelector<HTMLElement>(`#menu-panel-${group}`);
    if (!browser || !sticky || !panel) return;
    const sections = Array.from(panel.querySelectorAll<HTMLElement>(":scope > section[id^='category-']"));
    let frame = 0;

    function updateActiveCategory() {
      frame = 0;
      const activeBar = sticky && sticky.getBoundingClientRect().height > 0 ? sticky : searchWrap;
      if (!activeBar) return;
      const activationLine = activeBar.getBoundingClientRect().bottom + 8;
      let active: HTMLElement | undefined = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top > activationLine) break;
        active = section;
      }
      // A short final category may never reach the sticky navigation's edge.
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        active = sections.at(-1);
      }
      setSelectedSection(active?.id ?? null);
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
  function renderSectionPhoto(imageUrl: string | undefined, name: string) {
    if (query.trim() || !imageUrl) return null;
    return <figure className={styles.categoryPhoto}>
      <Image
        src={imageUrl}
        alt={`${name} — Dörtnal`}
        fill
        sizes={siteContentImageSizes}
        unoptimized={!imageUrl.startsWith("/assets/")}
      />
    </figure>;
  }

  const noteText = (category: MenuCategory) => locale === "en" ? category.noteEn : category.noteTr;

  function renderCategory(category: MenuCategory, grouped: boolean, showNote = true) {
    const items = categoryItems(category.id);
    const description = grouped ? "" : menuText(category, locale).description;
    const name = menuCategoryName(category, locale);
    const note = showNote ? noteText(category) : "";
    const headingId = `category-heading-${category.id}`;
    const Heading = grouped ? "h3" : "h2";
    const ItemHeading = grouped ? "h4" : "h3";
    const isFood = category.group === "food";
    return <section id={`category-${category.id}`} aria-labelledby={headingId} className={styles.category} key={category.id}>
      <header className={styles.categoryHeader}>
        <Heading id={headingId} lang={menuCategoryLanguage(category, locale)}>{name}</Heading>
        {description && <p>{description}</p>}
      </header>
      {!isFood && <DrinkTable items={items} allItems={menu.items.filter(item => item.categoryId === category.id)} locale={locale} headingId={headingId} itemHeading={t("itemHeading")} itemHeadingLevel={ItemHeading} priceHeading={t("priceHeading")} extrasHeading={t("extras")} omitUnlabelledColumn={category.nameTr === "Şişe Bira"} />}
      <div className={isFood ? styles.foodGrid : styles.drinkList}>{items.map(item => {
        const content = menuText(item, locale);
        return <article className={isFood ? styles.foodRow : styles.drinkRow} key={item.id}>
          <div className={styles.itemCopy}><ItemHeading>{content.name}</ItemHeading>{content.description && <p>{content.description}</p>}</div>
          <div className={styles.itemPrices}>{options(item.variants)}{!isFood && item.extras.length > 0 && <div className={styles.extras}>{options(item.extras, true)}</div>}</div>
          {isFood && item.extras.length > 0 && <div className={styles.extras}>{options(item.extras, true)}</div>}
        </article>;
      })}</div>
      {note && <p className={styles.categoryNote}>{note}</p>}
    </section>;
  }

  return <div className={styles.browser} ref={browserRef}>
    <div className={styles.menuSwitchWrap}>
      <button className={styles.menuSwitch} type="button" aria-controls={`menu-panel-${otherGroup}`} onClick={switchGroup}>
        <span>{t(otherGroup === "drinks" ? "goToDrinks" : "goToFood")}</span>
        <ArrowRight size={22} strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
    <div className={styles.sticky} ref={stickyRef}>
      <div className={styles.categoryPagination}>
        {navigationPosition.overflow && <button
          type="button" className={styles.categoryArrow} aria-label={t("previousCategories")} aria-controls="menu-categories"
          disabled={!navigationPosition.previous} onClick={() => pageCategories("previous")}
        ><ChevronLeft size={16} aria-hidden="true" /></button>}
        <nav key={group} id="menu-categories" ref={navigationRef} className={styles.categoryNav} aria-label={t("categoryNavigation")}>
          {navigationItems.map(entry => <a
              href={`#${entry.id}`}
              key={entry.id}
              lang={entry.language}
              aria-label={entry.name}
              aria-current={activeSection === entry.id ? "location" : undefined}
              title={entry.name}
            ><span>{entry.name}</span></a>)}
        </nav>
        {navigationPosition.overflow && <button
          type="button" className={styles.categoryArrow} aria-label={t("nextCategories")} aria-controls="menu-categories"
          disabled={!navigationPosition.next} onClick={() => pageCategories("next")}
        ><ChevronRight size={16} aria-hidden="true" /></button>}
      </div>
      <div className={styles.searchWrap} ref={searchWrapRef}>
        <label className={styles.search}>
          <Search size={16} aria-hidden="true" />
          <input type="search" aria-label={t("search")} placeholder={t("searchPlaceholder")} value={query} onChange={event => setQuery(event.target.value)} />
        </label>
      </div>
    </div>
    {(["food", "drinks"] as const).map(section => <div id={`menu-panel-${section}`} role="region" aria-label={t(section)} hidden={group !== section} className={styles.group} key={section}>
      {!sections[section].length && <p className={styles.empty}>{t(query ? "noResults" : "empty")}</p>}
      {sections[section].map(entry => {
        if (!entry.grouped) return renderCategory(entry.categories[0], false);
        const shownDescriptions = new Set<string>();
        const sectionNotes = new Map<string, string>();
        if (entry.notesAtEnd) {
          for (const category of entry.categories) {
            const note = noteText(category);
            const key = note.trim().replace(/\s+/g, " ");
            if (key && !sectionNotes.has(key)) sectionNotes.set(key, note);
          }
        }
        return <section id={entry.id} aria-labelledby={`${entry.id}-heading`} className={`${styles.category} ${styles.menuSection}`} key={entry.id}>
          {renderSectionPhoto(entry.imageUrl, entry.name)}
          <header className={styles.categoryHeader}>
            <h2 id={`${entry.id}-heading`} lang={entry.language}>{entry.name}</h2>
            {entry.description !== undefined
              ? (entry.description.trim() ? entry.description.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>) : null)
              : entry.categories.map(category => {
                  const { description } = menuText(category, locale);
                  const key = description.trim().replace(/\s+/g, " ");
                  if (!key || shownDescriptions.has(key)) return null;
                  shownDescriptions.add(key);
                  return <p key={category.id}>{description}</p>;
                })}
          </header>
          {entry.categories.map(category => renderCategory(category, true, !entry.notesAtEnd))}
          {[...sectionNotes].map(([key, note]) => <p className={styles.categoryNote} key={key}>{note}</p>)}
        </section>;
      })}
      {section === "food" && (
        <details className={styles.allergenDetails}>
          <summary className={styles.allergenSummary}>
            <span>{t("allergenGuide")}</span>
            <ChevronDown size={24} aria-hidden="true" />
          </summary>
          <div className={styles.allergenDetailsBody}>
            <AllergenGuide locale={locale} headingLevel="h3" />
            <p className={styles.allergenPageCta}>
              <a href={locale === "en" ? "/en/menu/allergens" : "/menu/alerjen-besin-degerleri"} className={styles.allergenLink}>
                <span>{t("allergenOpenPage")}</span>
                <ArrowUpRight size={20} aria-hidden="true" />
              </a>
            </p>
          </div>
        </details>
      )}
    </div>)}
    <footer className={styles.footer}>
      <p>{t("note")}</p>
      <p>{t("sourceNote")}</p>
      <p>{t("allergyNote")}</p>
      <p className={styles.footerAllergen}>
        <a href={locale === "en" ? "/en/menu/allergens" : "/menu/alerjen-besin-degerleri"} className={styles.allergenLink}>
          <span>{t("allergenGuide")}</span>
          <ArrowUpRight size={22} aria-hidden="true" />
        </a>
      </p>
    </footer>
  </div>;
}
