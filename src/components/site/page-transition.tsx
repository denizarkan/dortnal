"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const container = useRef<HTMLDivElement>(null);
  const previousPath = useRef(pathname);
  const fallbackTimer = useRef<number | null>(null);
  const enterTimer = useRef<number | null>(null);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      let target: URL;
      try { target = new URL(anchor.href, window.location.href); } catch { return; }
      if (target.origin !== window.location.origin) return;
      if (target.pathname === window.location.pathname && target.search === window.location.search) return;
      if (target.pathname === window.location.pathname && target.hash) return;
      if (container.current) container.current.dataset.state = "leaving";
      if (fallbackTimer.current) window.clearTimeout(fallbackTimer.current);
      fallbackTimer.current = window.setTimeout(() => {
        if (container.current?.dataset.state === "leaving") container.current.dataset.state = "idle";
      }, 4000);
    }
    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (fallbackTimer.current) window.clearTimeout(fallbackTimer.current);
    };
  }, []);

  useLayoutEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (fallbackTimer.current) {
      window.clearTimeout(fallbackTimer.current);
      fallbackTimer.current = null;
    }

    const scrollToTop = () => {
      if (window.location.hash) return;
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    scrollToTop();
    const frame = window.requestAnimationFrame(() => {
      scrollToTop();
      if (container.current) {
        container.current.dataset.state = "entering";
        if (enterTimer.current) window.clearTimeout(enterTimer.current);
        enterTimer.current = window.setTimeout(() => {
          if (container.current?.dataset.state === "entering") container.current.dataset.state = "idle";
        }, 320);
      }
    });

    return () => {
      window.cancelAnimationFrame(frame);
      if (enterTimer.current) window.clearTimeout(enterTimer.current);
    };
  }, [pathname]);

  return (
    <div ref={container} className="page-transition" data-state="idle">
      {children}
      <div className="page-transition-veil" aria-hidden="true" />
    </div>
  );
}
