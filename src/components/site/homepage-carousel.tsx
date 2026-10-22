"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./homepage.module.css";

export function HomepageCarousel({ children, heading, action, label, previousLabel, nextLabel }: {
  children: ReactNode; heading: ReactNode; action: ReactNode;
  label: string; previousLabel: string; nextLabel: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ previous: false, next: false });

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const update = () => setPosition({ previous: element.scrollLeft > 2, next: element.scrollLeft + element.clientWidth < element.scrollWidth - 2 });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener("scroll", update, { passive: true });
    update();
    return () => { observer.disconnect(); element.removeEventListener("scroll", update); };
  }, [children]);

  function move(direction: number) {
    const element = track.current;
    if (!element) return;
    const card = element.firstElementChild;
    const distance = (card?.getBoundingClientRect().width ?? element.clientWidth) + parseFloat(getComputedStyle(element).gap || "0");
    element.scrollBy({ left: direction * distance, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return <div className={styles.carousel} role="region" aria-roledescription="carousel" aria-label={label}>
    <div className={styles.programmeHeader}>
      {heading}
      <div className={styles.carouselControls}>
        <button type="button" onClick={() => move(-1)} disabled={!position.previous} aria-label={previousLabel}><ArrowLeft size={17} aria-hidden="true" /></button>
        <button type="button" onClick={() => move(1)} disabled={!position.next} aria-label={nextLabel}><ArrowRight size={17} aria-hidden="true" /></button>
      </div>
      {action}
    </div>
    <div className={styles.carouselTrack} ref={track} tabIndex={0}>{children}</div>
  </div>;
}
