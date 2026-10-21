"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { EventsGalleryPhoto } from "./events-gallery-photos";
import styles from "./events-gallery.module.css";

const photoSizes = "(max-width: 323px) 187px, (max-width: 499px) 57.8vw, (max-width: 640px) 289px, (max-width: 928px) 221px, (max-width: 1714px) 23.8vw, 408px";
const activePhotoSizes = "(max-width: 323px) 251px, (max-width: 499px) 77.52vw, (max-width: 640px) 388px, (max-width: 928px) 297px, (max-width: 1714px) 31.92vw, 548px";

type Props = {
  photos: EventsGalleryPhoto[];
  label: string;
  previousLabel: string;
  nextLabel: string;
  photoLabel: string;
};

export function EventsGallery({ photos, label, previousLabel, nextLabel, photoLabel }: Props) {
  const [active, setActive] = useState(0);
  const gallery = useRef<HTMLElement>(null);
  const resetAutoplay = useRef<() => void>(() => {});
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const count = photos.length;

  useEffect(() => {
    const element = gallery.current;
    if (!element) return;
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;

    function animate() {
      if (!element) return;
      x += (targetX - x) * .14;
      y += (targetY - y) * .14;
      const settled = Math.abs(targetX - x) < .001 && Math.abs(targetY - y) < .001;
      if (settled) { x = targetX; y = targetY; }
      element.style.setProperty("--gallery-pointer-x", x.toFixed(4));
      element.style.setProperty("--gallery-pointer-y", y.toFixed(4));
      frame = settled ? 0 : window.requestAnimationFrame(animate);
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(animate);
    }
    function move(event: globalThis.PointerEvent) {
      if (!pointer.matches || reducedMotion.matches || event.pointerType === "touch" || gesture.current) return;
      const photo = element?.querySelector<HTMLButtonElement>('button[data-visible][aria-current="true"]');
      if (!photo || !(event.target instanceof Node) || !photo.contains(event.target)) {
        leave();
        return;
      }
      const bounds = photo.getBoundingClientRect();
      targetX = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
      targetY = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
      schedule();
    }
    function leave() {
      targetX = targetY = 0;
      schedule();
    }
    function clear() {
      window.cancelAnimationFrame(frame);
      frame = 0;
      x = y = targetX = targetY = 0;
      element?.style.removeProperty("--gallery-pointer-x");
      element?.style.removeProperty("--gallery-pointer-y");
    }
    function visibilityChange() { if (document.hidden) clear(); }

    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("pointercancel", leave);
    pointer.addEventListener("change", clear);
    reducedMotion.addEventListener("change", clear);
    document.addEventListener("visibilitychange", visibilityChange);
    return () => {
      clear();
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("pointercancel", leave);
      pointer.removeEventListener("change", clear);
      reducedMotion.removeEventListener("change", clear);
      document.removeEventListener("visibilitychange", visibilityChange);
    };
  }, []);

  useEffect(() => {
    const element = gallery.current;
    if (!element || count < 2) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    let visible = false;
    let hovered = element.matches(":hover") && window.matchMedia("(hover: hover)").matches;
    let focused = element.contains(document.activeElement);

    function reset() {
      window.clearTimeout(timer);
      if (!visible || hovered || focused || gesture.current || document.hidden || reducedMotion.matches) return;
      timer = window.setTimeout(() => {
        setActive(current => (current + 1) % count);
        reset();
      }, 5000);
    }
    const enter = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "touch") return;
      hovered = true;
      reset();
    };
    const leave = () => { hovered = false; reset(); };
    const focusIn = () => { focused = true; reset(); };
    const focusOut = (event: FocusEvent) => {
      focused = event.relatedTarget instanceof Node && element.contains(event.relatedTarget);
      reset();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .15;
      reset();
    }, { threshold: [0, .15] });
    observer.observe(element);
    resetAutoplay.current = reset;
    element.addEventListener("pointerenter", enter);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("focusin", focusIn);
    element.addEventListener("focusout", focusOut);
    document.addEventListener("visibilitychange", reset);
    reducedMotion.addEventListener("change", reset);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      resetAutoplay.current = () => {};
      element.removeEventListener("pointerenter", enter);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("focusin", focusIn);
      element.removeEventListener("focusout", focusOut);
      document.removeEventListener("visibilitychange", reset);
      reducedMotion.removeEventListener("change", reset);
    };
  }, [count]);

  function select(index: number) {
    setActive((index + count) % count);
    resetAutoplay.current();
  }

  function finishGesture(event: PointerEvent<HTMLElement>) {
    const start = gesture.current;
    gesture.current = null;
    resetAutoplay.current();
    if (!start || start.id !== event.pointerId) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.2) {
      suppressClick.current = true;
      select(active + (x < 0 ? 1 : -1));
    }
  }

  return (
    <section
      ref={gallery}
      className={styles.gallery}
      aria-label={label}
      aria-roledescription="carousel"
      onKeyDown={event => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        select(event.key === "Home" ? 0 : event.key === "End" ? count - 1 : active + (event.key === "ArrowRight" ? 1 : -1));
        if ((event.target as HTMLElement).closest("button[data-visible]")) {
          const gallery = event.currentTarget;
          requestAnimationFrame(() => gallery.querySelector<HTMLButtonElement>('button[data-visible][aria-current="true"]')?.focus({ preventScroll: true }));
        }
      }}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        suppressClick.current = false;
        gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        resetAutoplay.current();
      }}
      onPointerMove={event => {
        const start = gesture.current;
        if (!start || start.id !== event.pointerId) return;
        if (Math.abs(event.clientX - start.x) > 10 && Math.abs(event.clientX - start.x) > Math.abs(event.clientY - start.y)) {
          event.currentTarget.setPointerCapture(event.pointerId);
        }
      }}
      onPointerUp={finishGesture}
      onPointerCancel={() => { gesture.current = null; resetAutoplay.current(); }}
      onClickCapture={event => {
        if (!suppressClick.current) return;
        event.preventDefault();
        event.stopPropagation();
        suppressClick.current = false;
      }}
    >
      <div className={styles.track}>
        {photos.map((photo, index) => {
          const offset = (index - active + count + Math.floor(count / 2)) % count - Math.floor(count / 2);
          const distance = Math.abs(offset);
          const visible = distance <= 2;
          return (
            <button
              key={photo.src}
              type="button"
              className={styles.photo}
              style={{ "--offset": offset, "--distance": distance, "--side": Math.sign(offset), zIndex: count - distance } as CSSProperties}
              data-visible={visible}
              aria-current={offset === 0 ? "true" : undefined}
              aria-label={`${photoLabel} ${index + 1}: ${photo.alt}`}
              aria-hidden={!visible}
              inert={!visible}
              onClick={() => select(index)}
            >
              <span className={styles.photoSurface}>
                <picture style={{ position: "absolute", inset: 0 }}>
                  <source type="image/webp" srcSet={[320, 640, 960].map(width => `${photo.src.replace("-960.webp", `-${width}.webp`)} ${width}w`).join(", ")} sizes={offset === 0 ? activePhotoSizes : photoSizes} />
                  {/* These pre-sized assets cap gallery downloads at 960px. */}
                  <Image src={photo.src} alt={photo.alt} fill unoptimized loading={visible ? "eager" : "lazy"} draggable={false} />
                </picture>
              </span>
            </button>
          );
        })}
      </div>
      <button type="button" className={`${styles.arrow} ${styles.previous}`} aria-label={previousLabel} onClick={() => select(active - 1)}>
        <ChevronLeft aria-hidden="true" size={26} strokeWidth={1.5} />
      </button>
      <button type="button" className={`${styles.arrow} ${styles.next}`} aria-label={nextLabel} onClick={() => select(active + 1)}>
        <ChevronRight aria-hidden="true" size={26} strokeWidth={1.5} />
      </button>
      <div className={styles.pagination}>
        {photos.map((photo, index) => (
          <button key={photo.src} type="button" aria-label={`${photoLabel} ${index + 1}`} aria-current={index === active ? "true" : undefined} onClick={() => select(index)} />
        ))}
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">{photoLabel} {active + 1} / {count}</p>
    </section>
  );
}
