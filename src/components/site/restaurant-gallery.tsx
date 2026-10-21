"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

type GalleryPhoto = { src: string; alt: string };
type Props = { photos: GalleryPhoto[]; label: string };

export function RestaurantGallery({ photos, label }: Props) {
  const gallery = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = gallery.current;
    if (!element) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | undefined;
    let revealTimer: number | undefined;
    let started = false;
    let revealed = false;
    let inView = false;
    let disposed = false;
    const imagesReady = Promise.all(
      Array.from(element.querySelectorAll("img"), image => image.decode().catch(() => undefined)),
    );

    function cancelDelay() {
      window.clearTimeout(revealTimer);
      revealTimer = undefined;
    }

    function showGallery() {
      if (!element) return;
      cancelDelay();
      revealed = true;
      element.dataset.spread = "visible";
      element.style.removeProperty("--gallery-entry-offset");
      observer?.disconnect();
    }

    async function beginEntrance() {
      await imagesReady;
      if (!element || disposed || started || revealed || !inView) return;
      const card = element.querySelector<HTMLElement>(".restaurant-food-image");
      if (!card) {
        showGallery();
        return;
      }
      cancelDelay();
      started = true;
      observer?.disconnect();
      const bounds = element.getBoundingClientRect();
      const angle = 8 * Math.PI / 180;
      const halfCardHeight = (card.offsetHeight * Math.cos(angle) + card.offsetWidth * Math.sin(angle)) / 2;
      const offset = window.innerHeight - (bounds.top + bounds.height / 2) + halfCardHeight + 24;
      element.style.setProperty("--gallery-entry-offset", Math.max(0, offset) + "px");
      // Commit the off-screen stack before transitioning it into the gallery.
      card.getBoundingClientRect();
      element.dataset.spread = "entering";
      revealTimer = window.setTimeout(() => {
        element.dataset.spread = "spreading";
        revealTimer = window.setTimeout(showGallery, 1750);
      }, 850);
    }

    function configureSpread() {
      observer?.disconnect();
      cancelDelay();
      inView = false;
      if (preference.matches || started || revealed || !("IntersectionObserver" in window)) {
        showGallery();
        return;
      }
      if (!element) return;
      element.dataset.spread = "pending";
      const threshold = Math.min(.3, window.innerHeight * .5 / element.offsetHeight);
      observer = new IntersectionObserver((entries) => {
        inView = entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= threshold);
        if (inView) {
          if (revealTimer === undefined) revealTimer = window.setTimeout(beginEntrance, 600);
        } else {
          cancelDelay();
        }
      }, { threshold, rootMargin: "0px 0px -6% 0px" });
      observer.observe(element);
    }

    configureSpread();
    preference.addEventListener("change", configureSpread);
    window.addEventListener("resize", configureSpread);
    return () => {
      disposed = true;
      observer?.disconnect();
      cancelDelay();
      preference.removeEventListener("change", configureSpread);
      window.removeEventListener("resize", configureSpread);
      delete element.dataset.spread;
      element.style.removeProperty("--gallery-entry-offset");
    };
  }, []);

  return (
    <div ref={gallery} className="restaurant-gallery" role="region" aria-label={label}>
      {photos.map((photo) => (
        <div key={photo.src} className="restaurant-food-image">
          <Image src={photo.src} alt={photo.alt} fill loading="eager" sizes="(min-width: 2000px) 396px, 20vw" />
        </div>
      ))}
    </div>
  );
}
