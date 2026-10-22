"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { navigationItems } from "@/lib/navigation";
import { legalDocuments } from "@/lib/legal";

function hasLightBackground(element: Element | null): boolean {
  const composite = [0, 0, 0];
  let remaining = 1;
  while (element && remaining > 0.01) {
    const style = getComputedStyle(element);
    // Keep the existing light treatment over photography and video.
    if (element.matches("img, video, canvas") || style.backgroundImage !== "none") return false;
    const channels = style.backgroundColor.match(/[\d.]+/g)?.map(Number);
    if (channels && channels.length >= 3) {
      const alpha = channels[3] ?? 1;
      for (let index = 0; index < 3; index++) composite[index] += channels[index] * alpha * remaining;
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

export function SiteHeader({ revealOnScroll = false }: { revealOnScroll?: boolean }) {
  const nav = useTranslations("Navigation");
  const ui = useTranslations("Interface");
  const brand = useTranslations("Brand");
  const language = useTranslations("Language");
  const locale = useLocale();
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const releaseScroll = useRef<(() => void) | null>(null);
  const surface = useRef<HTMLDivElement>(null);
  const revealAnimation = useRef<Animation | null>(null);
  const closing = useRef(false);
  const [phase, setPhase] = useState<"closed" | "opening" | "open" | "closing">("closed");
  const open = phase !== "closed";

  useEffect(() => {
    const element = header.current;
    if (!element) return;
    const controls = element.querySelectorAll<HTMLElement>(".menu-toggle, .language-switch");
    let frame = 0;

    function updateContrast() {
      frame = 0;
      if (!element || dialog.current?.open) return;
      const bounds = element.getBoundingClientRect();
      // Sample the final resting position even while the header is sliding in.
      const top = element.dataset.scroll ? 0 : bounds.top;
      const y = top + bounds.height / 2;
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

  useEffect(() => {
    if (!revealOnScroll) return;
    const element = header.current;
    const hero = document.querySelector<HTMLElement>(".hero");
    if (!element || !hero) return;
    let frame = 0;
    let previousY = Math.max(0, window.scrollY);
    let direction = 0;
    let travel = 0;
    let floating = false;
    let visible = false;

    function update() {
      frame = 0;
      if (!element || !hero) return;
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - previousY;
      previousY = currentY;
      if (dialog.current?.open) return;
      if (hero.getBoundingClientRect().bottom <= 0) floating = true;
      if (!floating || currentY === 0) {
        floating = false;
        visible = false;
        direction = 0;
        travel = 0;
        delete element.dataset.scroll;
        delete element.dataset.scrollAnimated;
        element.inert = false;
        return;
      }
      if (delta !== 0) {
        const nextDirection = Math.sign(delta);
        if (nextDirection !== direction) travel = 0;
        direction = nextDirection;
        travel += Math.abs(delta);
        // Ignore small direction changes from trackpads and touch scrolling.
        if (travel >= 12) visible = direction < 0;
      }
      // Only animate hiding after a reveal, avoiding a flash on the first pass down.
      if (visible) element.dataset.scrollAnimated = "true";
      element.dataset.scroll = visible ? "visible" : "hidden";
      element.inert = !visible;
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      delete element.dataset.scroll;
      delete element.dataset.scrollAnimated;
      element.inert = false;
    };
  }, [revealOnScroll, pathname]);

  function cancelReveal() {
    if (!revealAnimation.current) return;
    revealAnimation.current.onfinish = null;
    revealAnimation.current.cancel();
    revealAnimation.current = null;
  }

  function animateBackground(expand: boolean, complete: () => void) {
    const background = surface.current;
    const icon = trigger.current?.querySelector("svg")?.getBoundingClientRect();
    if (!background || !icon || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelReveal();
      if (background) background.style.clipPath = expand ? "none" : "circle(0px)";
      complete();
      return;
    }

    const x = icon.left + icon.width / 2;
    const y = icon.top + icon.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 2;
    const collapsed = "circle(0px at " + x + "px " + y + "px)";
    const expanded = "circle(" + radius + "px at " + x + "px " + y + "px)";
    const currentClip = getComputedStyle(background).clipPath;
    cancelReveal();
    const animation = background.animate(
      [{ clipPath: expand ? collapsed : currentClip === "none" ? expanded : currentClip },
        { clipPath: expand ? expanded : collapsed }],
      { duration: expand ? 700 : 500, easing: "cubic-bezier(.65, 0, .35, 1)", fill: "forwards" },
    );
    revealAnimation.current = animation;
    animation.onfinish = () => {
      background.style.clipPath = expand ? "none" : collapsed;
      cancelReveal();
      complete();
    };
  }

  function openMenu() {
    const menu = dialog.current;
    if (!menu || menu.open) return;
    const headerWidth = header.current?.getBoundingClientRect().width ?? document.documentElement.clientWidth;
    menu.style.setProperty("--navigation-header-width", headerWidth + "px");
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
      if (dialog.current?.open && header.current) {
        dialog.current.style.setProperty("--navigation-header-width", header.current.getBoundingClientRect().width + "px");
      }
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
      .filter((control) => getComputedStyle(control).visibility !== "hidden");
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
        <Link prefetch={false} key={value} href={navigationItems.find(item => item.href === pathname)?.href ?? legalDocuments.find(item => item.href === pathname)?.href ?? "/"} locale={value} lang={value} aria-label={language(value)} aria-current={locale === value ? "true" : undefined} onClick={closeMenuImmediately}>
          {language(value === "tr" ? "trShort" : "enShort")}
        </Link>
      ))}
    </nav>
  );

  return (
    <>
      <header ref={header} className="site-header">
        {revealOnScroll && <div className="site-header-shade" aria-hidden="true" />}
        <button ref={trigger} type="button" className="menu-toggle" onClick={openMenu} aria-label={ui("menu")} aria-expanded={open} aria-controls="site-navigation">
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
          {languages}
        </div>
        <nav className="navigation-list" aria-label={ui("mainNavigation")}>
          {navigationItems.map((item, index) => (
            <Link prefetch={false} key={item.key} href={item.href} onClick={closeMenuImmediately}>
              <span className="navigation-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <span>{nav(item.key)}</span>
              <ArrowUpRight size={25} strokeWidth={1} aria-hidden="true" />
            </Link>
          ))}
        </nav>
        <p className="navigation-location">{brand("location")}</p>
      </dialog>
    </>
  );
}
