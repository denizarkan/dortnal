"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CarouselControls } from "./carousel-controls";
import styles from "./upcoming-events-carousel.module.css";

export function EventCarousel({ children, heading, action, label, previousLabel, nextLabel }: {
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
    const distance = (card?.getBoundingClientRect().width ?? element.clientWidth) + parseFloat(getComputedStyle(element).columnGap);
    element.scrollBy({ left: direction * distance, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return <div className={styles.carousel} role="region" aria-roledescription="carousel" aria-label={label}>
    <div className={styles.programmeHeader}>
      {heading}
      {action}
    </div>
    <div className={styles.carouselTrack} ref={track} tabIndex={0}>{children}</div>
    <CarouselControls previousLabel={previousLabel} nextLabel={nextLabel} onMove={move}
      previousDisabled={!position.previous} nextDisabled={!position.next} />
  </div>;
}
