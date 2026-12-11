"use client";

import Image from "@/components/site/static-image";
import { useLocale, useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { navigationItems } from "@/lib/navigation";
import { legalDocuments } from "@/lib/legal";
import { formatEventDate, occurrenceDate } from "@/lib/events/model";
import { ContactIcons } from "./contact-icons";
import { EventPoster } from "./event-poster";
import "./site-header.css";

type NavigationEvent = {
  id: string;
  start: string;
  time: string;
  title: string;
  posterUrl: string;
  posterAlt: string;
  eventType: string;
  ticketUrl: string;
};

const eventFallbacks: Record<string, string> = {
  longNights: "dortnal_venue_01.jpg",
  filmTherapy: "dortnal_venue_09.png",
  karaoke: "dortnal_venue_11.png",
  longTable: "dortnal_venue_10.jpg",
};

function hasLightBackground(element: Element | null): boolean {
  const composite = [0, 0, 0];
  let remaining = 1;
  while (element && remaining > 0.01) {
    const style = getComputedStyle(element);
    // Keep the existing light treatment over photography and video.
    if (element.matches("img, video, canvas") || style.backgroundImage !== "none") return false;
    const color = style.backgroundColor;
    const channels = color.match(/[\d.]+/g)?.map(Number);
    if (channels && channels.length >= 3) {
      const alpha = channels[3] ?? 1;
      const scale = color.startsWith("color(srgb ") ? 255 : 1;
      for (let index = 0; index < 3; index++) composite[index] += channels[index] * scale * alpha * remaining;
      remaining *= 1 - alpha;
    }
    element = element.parentElement;
  }
  const linear = composite.map(channel => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722 > 0.18;
}

const subscribeToHydration = () => () => {};

export function SiteHeader() {
  const interactive = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const nav = useTranslations("Navigation");
  const ui = useTranslations("Interface");
  const brand = useTranslations("Brand");
  const language = useTranslations("Language");
  const eventsText = useTranslations("Events");
  const footer = useTranslations("Footer");
  const locale = useLocale();
  const pathname = usePathname();
  const params = useParams<{ id?: string }>();
  const header = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const releaseScroll = useRef<(() => void) | null>(null);
  const surface = useRef<HTMLDivElement>(null);
  const menuContent = useRef<HTMLDivElement>(null);
  const revealAnimation = useRef<Animation | null>(null);
  const contentAnimation = useRef<Animation | null>(null);
  const closing = useRef(false);
  const [phase, setPhase] = useState<"closed" | "opening" | "open" | "closing">("closed");
  const [events, setEvents] = useState<NavigationEvent[] | null>(null);
  const [eventsFailed, setEventsFailed] = useState(false);
  const [eventDate, setEventDate] = useState<string | null>(null);
  const open = phase !== "closed";

  useEffect(() => {
    const timer = window.setTimeout(() => setEventDate(new URLSearchParams(window.location.search).get("date")), 0);
    return () => window.clearTimeout(timer);
  }, [pathname, params.id]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    fetch("/api/navigation-events", { signal: controller.signal, cache: "no-store" })
      .then(response => {
        if (!response.ok) throw new Error("Events unavailable");
        return response.json() as Promise<NavigationEvent[]>;
      })
      .then(setEvents)
      .catch(() => { if (!controller.signal.aborted) setEventsFailed(true); });
    return () => controller.abort();
  }, [open]);

  useEffect(() => {
    const element = header.current;
    if (!element) return;
    const controls = element.querySelectorAll<HTMLElement>(".menu-toggle, .language-switch");
    let frame = 0;

    function updateContrast() {
      frame = 0;
      if (!element || dialog.current?.open) return;
      const bounds = element.getBoundingClientRect();
      const y = bounds.top + bounds.height / 2;
      if (y < 0 || y >= window.innerHeight) return;
      for (const control of controls) {
        const box = control.getBoundingClientRect();
        const x = box.left + box.width / 2;
        const background = document.elementsFromPoint(x, y).find(candidate =>
          !element.contains(candidate) && !dialog.current?.contains(candidate),
        ) ?? null;
        control.dataset.background = hasLightBackground(background) ? "light" : "dark";
      }
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(updateContrast);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(element);
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("load", schedule, true);
    return () => {
      window.cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule, true);
    };
  }, [pathname]);

  function cancelReveal() {
    if (revealAnimation.current) {
      revealAnimation.current.onfinish = null;
      revealAnimation.current.cancel();
    }
    contentAnimation.current?.cancel();
    revealAnimation.current = null;
    contentAnimation.current = null;
  }

  function animateBackground(expand: boolean, complete: () => void) {
    const background = surface.current;
    const content = menuContent.current;
    const collapsed = "inset(0 0 100% 0)";
    const expanded = "inset(0 0 0% 0)";
    if (!background || !content || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelReveal();
      if (background) background.style.clipPath = expand ? expanded : collapsed;
      if (content) content.style.clipPath = expand ? expanded : collapsed;
      complete();
      return;
    }

    const currentClip = getComputedStyle(background).clipPath;
    const currentContentClip = getComputedStyle(content).clipPath;
    cancelReveal();
    const options: KeyframeAnimationOptions = { duration: expand ? 450 : 350, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "forwards" };
    contentAnimation.current = content.animate(
      [{ clipPath: expand ? collapsed : currentContentClip === "none" ? expanded : currentContentClip },
        { clipPath: expand ? expanded : collapsed }],
      options,
    );
    const animation = background.animate(
      [{ clipPath: expand ? collapsed : currentClip === "none" ? expanded : currentClip },
        { clipPath: expand ? expanded : collapsed }],
      options,
    );
    revealAnimation.current = animation;
    animation.onfinish = () => {
      background.style.clipPath = expand ? expanded : collapsed;
      content.style.clipPath = expand ? expanded : collapsed;
      cancelReveal();
      complete();
    };
  }

  function openMenu() {
    const menu = dialog.current;
    if (!menu || menu.open) return;
    setEvents(null);
    setEventsFailed(false);
    setEventDate(new URLSearchParams(window.location.search).get("date"));
    const root = document.documentElement;
    const previousOverflow = document.body.style.overflow;
    const previousRootOverflowY = root.style.overflowY;
    const position = { left: window.scrollX, top: window.scrollY };
    const holdPagePosition = () => {
      if (window.scrollX !== position.left || window.scrollY !== position.top) {
        window.scrollTo({ ...position, behavior: "instant" });
      }
    };
    // Keep the native scrollbar painted while the modal holds the page still.
    root.style.overflowY = "scroll";
    window.addEventListener("scroll", holdPagePosition, { passive: true });
    releaseScroll.current = () => {
      window.removeEventListener("scroll", holdPagePosition);
      document.body.style.overflow = previousOverflow;
      root.style.overflowY = previousRootOverflowY;
    };
    closing.current = false;
    menu.scrollTop = 0;
    menu.showModal();
    document.body.style.overflow = "hidden";
    setPhase("opening");
    dialog.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    animateBackground(true, () => setPhase("open"));
  }

  function closeMenu() {
    if (!dialog.current?.open || closing.current) return;
    closing.current = true;
    setPhase("closing");
    animateBackground(false, closeMenuImmediately);
  }

  function closeMenuImmediately() {
    cancelReveal();
    restorePageScroll();
    dialog.current?.close();
    closing.current = false;
    setPhase("closed");
  }

  function restorePageScroll() {
    releaseScroll.current?.();
    releaseScroll.current = null;
  }

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finishReveal = () => { revealAnimation.current?.finish(); };
    const handleResize = () => {
      finishReveal();
    };
    const handleMotionChange = () => { if (reducedMotion.matches) finishReveal(); };
    window.addEventListener("resize", handleResize);
    reducedMotion.addEventListener("change", handleMotionChange);
    return () => {
      cancelReveal();
      releaseScroll.current?.();
      window.removeEventListener("resize", handleResize);
      reducedMotion.removeEventListener("change", handleMotionChange);
    };
  }, []);

  function keepFocusInMenu(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]"))
      .filter((control) => getComputedStyle(control).visibility !== "hidden" && control.getClientRects().length > 0);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  const logo = (
    <Link prefetch={false} href="/" className="site-brand" aria-label={brand("homeLabel")} onClick={closeMenuImmediately}>
      <Image src="/assets/logos/logo.png" alt={brand("logoAlt")} width={2758} height={617} sizes="(min-width: 2560px) 345px, (max-width: 640px) 150px, 240px" preload />
    </Link>
  );

  const languages = (
    <nav className="language-switch" aria-label={ui("languageNavigation")}>
      {(["tr", "en"] as const).map((value) => (
        <Link prefetch={false} key={value} href={pathname === "/events/[id]" && params.id
          ? { pathname: "/events/[id]", params: { id: params.id }, ...(eventDate ? { query: { date: eventDate } } : {}) }
          : navigationItems.find(item => item.href === pathname)?.href ?? legalDocuments.find(item => item.href === pathname)?.href ?? "/"} locale={value} lang={value} aria-label={language(value)} aria-current={locale === value ? "true" : undefined} onClick={closeMenuImmediately}>
          {language(value === "tr" ? "trShort" : "enShort")}
        </Link>
      ))}
    </nav>
  );

  return (
    <>
      <header ref={header} className="site-header">
        <button ref={trigger} type="button" className="menu-toggle" disabled={!interactive} onClick={openMenu} aria-label={ui("menu")} aria-expanded={open} aria-controls="site-navigation">
          <Menu size={22} strokeWidth={1.5} aria-hidden="true" />
          <span>{ui("menu")}</span>
        </button>
        {logo}
        {languages}
      </header>
      <dialog ref={dialog} id="site-navigation" className="navigation-dialog" data-state={phase} aria-label={ui("mainNavigation")} onKeyDown={keepFocusInMenu} onCancel={(event) => { event.preventDefault(); closeMenu(); }} onClose={() => { cancelReveal(); restorePageScroll(); closing.current = false; setPhase("closed"); trigger.current?.focus({ preventScroll: true }); }}>
        <div ref={surface} className="navigation-surface" aria-hidden="true" />
        <div className="navigation-dialog-header">
          <button type="button" className="menu-toggle" onClick={closeMenu} aria-label={ui("close")} autoFocus>
            <X size={22} strokeWidth={1.5} aria-hidden="true" /><span>{ui("close")}</span>
          </button>
          {logo}
          <nav className="navigation-quick" aria-label={ui("mainNavigation")}>
            <Link prefetch={false} href="/events" onClick={closeMenuImmediately}>{nav("events")}</Link>
            <Link prefetch={false} href="/menu" onClick={closeMenuImmediately}>{nav("menu")}</Link>
            <Link prefetch={false} href="/reservations" onClick={closeMenuImmediately}>{nav("reservation")}</Link>
          </nav>
          {languages}
        </div>
        <div ref={menuContent} className="navigation-content">
          <div className="navigation-primary">
            <nav className="navigation-list" aria-label={ui("mainNavigation")}>
              {navigationItems.map(item => (
                <Link prefetch={false} key={item.key} href={item.href} onClick={closeMenuImmediately}>{nav(item.key)}</Link>
              ))}
            </nav>
            <ContactIcons className="navigation-social" whatsappLabel={footer("whatsapp")} />
          </div>
          <section className="navigation-events" aria-label={eventsText("title")}>
            {eventsFailed && <p className="navigation-events-message">{eventsText("unavailable")}</p>}
            {events?.length === 0 && <p className="navigation-events-message">{eventsText("empty")}</p>}
            {events?.map(event => (
              <article className="navigation-event" key={event.id + event.start}>
                <div className="navigation-event-copy">
                  <h3 lang="tr">{event.title}</h3>
                  <time dateTime={event.start}>{formatEventDate(event.start, locale)} · {event.time}</time>
                  <Link prefetch={false} href={{ pathname: "/events/[id]", params: { id: event.id }, query: { date: occurrenceDate(event.start) } }} onClick={closeMenuImmediately}>{eventsText("eventDetails")}</Link>
                  {event.ticketUrl && <a href={event.ticketUrl} target="_blank" rel="noopener noreferrer">{eventsText("buyTicket")}</a>}
                </div>
                <div className="navigation-event-media">
                  <Link prefetch={false} href={{ pathname: "/events/[id]", params: { id: event.id }, query: { date: occurrenceDate(event.start) } }} className="navigation-event-image" onClick={closeMenuImmediately} aria-label={`${event.title} · ${eventsText("eventDetails")}`}>
                    <EventPoster src={event.posterUrl} alt="" thumbnail fallbackPoster={`/assets/images/${eventFallbacks[event.eventType] ?? "dortnal_venue_01.jpg"}`} />
                  </Link>
                </div>
              </article>
            ))}
          </section>
        </div>
      </dialog>
    </>
  );
}
