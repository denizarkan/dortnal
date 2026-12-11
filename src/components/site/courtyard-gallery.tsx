"use client";

import Image from "@/components/site/static-image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CarouselControls } from "./carousel-controls";
import styles from "./courtyard.module.css";

const stackSize = 4;
const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(callback: () => void) {
  const preference = window.matchMedia(motionQuery);
  preference.addEventListener("change", callback);
  return () => preference.removeEventListener("change", callback);
}

type GalleryLabels = {
  label: string;
  previous: string;
  next: string;
};

type GalleryPhoto = { src: string; alt: string };

export function CourtyardGallery({ labels, photos }: { labels: GalleryLabels; photos: GalleryPhoto[] }) {
  const count = photos.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, () => window.matchMedia(motionQuery).matches, () => false);
  const playing = !paused && !reducedMotion;
  const stack = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = stack.current;
    if (!element || !playing) return;
    let visible = false;
    let timer: number | undefined;

    function schedule() {
      window.clearInterval(timer);
      if (!visible || document.hidden || element?.matches(":hover") && window.matchMedia("(hover: hover)").matches) return;
      timer = window.setInterval(() => setActive(index => (index + 1) % count), 5000);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .15;
      schedule();
    }, { threshold: .15 });
    observer.observe(element);
    element.addEventListener("pointerenter", schedule);
    element.addEventListener("pointerleave", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
      element.removeEventListener("pointerenter", schedule);
      element.removeEventListener("pointerleave", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [count, playing]);

  function move(direction: number) {
    setPaused(true);
    setActive(index => (index + direction + count) % count);
  }

  return (
    <div className={styles.courtyardGallery} role="region" aria-roledescription="carousel" aria-label={labels.label}>
      <div ref={stack} className={styles.courtyardStack} aria-live={playing ? "off" : "polite"}>
        {Array.from({ length: Math.min(stackSize, count) }, (_, depth) => {
          const photo = photos[(active + depth) % count];
          return (
            <div key={photo.src} className={styles.courtyardCard} data-depth={depth} aria-hidden={depth !== 0}>
              <Image
                src={photo.src}
                alt={depth === 0 ? photo.alt : ""}
                fill
                loading="lazy"
                sizes="(max-width: 747px) calc(100vw - 48px), (max-width: 1023px) 700px, (max-width: 1920px) 42vw, 800px"
              />
            </div>
          );
        })}
      </div>
      <CarouselControls previousLabel={labels.previous} nextLabel={labels.next} onMove={move} />
    </div>
  );
}
