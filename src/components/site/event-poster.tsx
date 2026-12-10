import { isVideoPoster } from "@/lib/events/media";
import staticImageLoader from "@/lib/static-image-loader";
import videoPosters from "@/generated/video-posters.json";
import type { EventType } from "@/i18n/event-catalog";

const fallbackPhotos: Partial<Record<EventType, string>> = {
  longNights: "dortnal_venue_01.jpg",
  filmTherapy: "dortnal_venue_09.png",
  karaoke: "dortnal_venue_11.png",
  longTable: "dortnal_venue_10.jpg",
};

export function eventFallbackPhoto(type: EventType) {
  return `/assets/images/${fallbackPhotos[type] ?? "dortnal_venue_01.jpg"}`;
}

export function EventPoster({ src, alt, width, height, video = isVideoPoster(src), thumbnail = false, fallbackPoster }: {
  src: string; alt: string; width?: number; height?: number; video?: boolean; thumbnail?: boolean; fallbackPoster?: string;
}) {
  const poster = video
    ? (videoPosters as Record<string, string>)[src] ?? (fallbackPoster && staticImageLoader({ src: fallbackPoster, width: width ?? 960 }))
    : undefined;

  if (video && !thumbnail) {
    return <video src={src} poster={poster} width={width} height={height} controls muted playsInline preload="none" aria-label={alt}>{alt}</video>;
  }

  const imageSrc = video ? poster : staticImageLoader({ src, width: width ?? 960 });
  if (!imageSrc) return null;
  // Uploaded media can be served from local storage or a public Blob store.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={imageSrc} alt={video ? "" : alt} width={width} height={height} loading="lazy" decoding="async" />;
}
