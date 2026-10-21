"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";

const PARALLAX_TRAVEL = .24;

type Props = {
  src: string | StaticImageData;
  alt: string;
  objectPosition?: CSSProperties["objectPosition"];
  // Vertical fractions of the source image that should remain inside the frame.
  subjectBounds?: { top: number; bottom: number };
};

export function ParallaxImage({ src, alt, objectPosition = "center", subjectBounds }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const position = String(objectPosition).trim().split(/\s+/);
  const focusY = position[1]?.endsWith("%") ? Math.max(0, Math.min(1, parseFloat(position[1]) / 100))
    : position.includes("top") ? 0 : position.includes("bottom") ? 1 : .5;
  const subjectTop = subjectBounds?.top;
  const subjectBottom = subjectBounds?.bottom;

  useEffect(() => {
    const element = container.current;
    const layer = photo.current;
    const picture = image.current;
    if (!element || !layer || !picture) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    function update() {
      frame = 0;
      if (!element || !layer || !picture) return;
      if (preference.matches) {
        element.style.removeProperty("--parallax-image-offset");
        return;
      }
      const bounds = element.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      if (bounds.bottom < 0 || bounds.top > viewportHeight) return;
      if (picture.naturalWidth && picture.naturalHeight) {
        const ratio = String(picture.naturalWidth / picture.naturalHeight);
        if (element.style.getPropertyValue("--parallax-image-ratio") !== ratio) {
          element.style.setProperty("--parallax-image-ratio", ratio);
        }
      }
      const imageHeight = layer.getBoundingClientRect().height;
      const availableCrop = Math.max(0, imageHeight - bounds.height);
      let minimumCrop = 0;
      let maximumCrop = availableCrop;
      if (subjectTop !== undefined && subjectBottom !== undefined) {
        const margin = Math.min(24, bounds.height * .04);
        minimumCrop = Math.max(0, subjectBottom * imageHeight - bounds.height + margin);
        maximumCrop = Math.min(availableCrop, subjectTop * imageHeight - margin);
        if (minimumCrop > maximumCrop) {
          const subjectCenter = (subjectTop + subjectBottom) / 2 * imageHeight;
          minimumCrop = maximumCrop = Math.max(0, Math.min(availableCrop, subjectCenter - bounds.height / 2));
        }
      }
      const baseCrop = availableCrop * focusY;
      const focalCrop = Math.max(minimumCrop, Math.min(maximumCrop, baseCrop));
      const travel = bounds.height * PARALLAX_TRAVEL;
      const startCrop = Math.min(maximumCrop, focalCrop + travel);
      const endCrop = Math.max(minimumCrop, focalCrop - travel);
      const progress = Math.max(-1, Math.min(1,
        (viewportHeight / 2 - bounds.top - bounds.height / 2) / ((viewportHeight + bounds.height) / 2)
      ));
      const crop = startCrop + (endCrop - startCrop) * ((progress + 1) / 2);
      element.style.setProperty("--parallax-image-offset", baseCrop - crop + "px");
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    preference.addEventListener("change", schedule);
    picture.addEventListener("load", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      preference.removeEventListener("change", schedule);
      picture.removeEventListener("load", schedule);
    };
  }, [focusY, subjectTop, subjectBottom, src]);

  return (
    <div ref={container} className="parallax-image" style={{
      "--parallax-image-ratio": typeof src === "string" ? 1 : src.width / src.height,
      "--parallax-image-focus-y": `${focusY * 100}%`,
    } as CSSProperties}>
      <div ref={photo} className="parallax-image-photo">
        <Image ref={image} src={src} alt={alt} fill sizes="100vw" style={{ objectPosition }} />
      </div>
    </div>
  );
}
