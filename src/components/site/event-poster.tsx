import { getImageProps } from "next/image";
import { isVideoPoster } from "@/lib/events/media";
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

function optimizeStaticAsset(src: string, alt: string, width?: number, height?: number) {
  if (!src.startsWith("/assets/")) return { src, srcSet: undefined };
  const { props } = getImageProps({ src, alt, width: width ?? 960, height: height ?? 1200 });
  return { src: props.src, srcSet: props.srcSet };
}

export function EventPoster({ src, alt, width, height, video = isVideoPoster(src), thumbnail = false, fallbackPoster }: {
  src: string; alt: string; width?: number; height?: number; video?: boolean; thumbnail?: boolean; fallbackPoster?: string;
}) {
  const generatedPoster = video ? (videoPosters as Record<string, string>)[src] : undefined;
  const poster = video
    ? generatedPoster ?? (fallbackPoster ? optimizeStaticAsset(fallbackPoster, "", width, height).src : undefined)
    : undefined;

  if (video && !thumbnail) {
    const videoSrc = !generatedPoster && !src.includes("#") ? `${src}#t=0.001` : src;
    return <video src={videoSrc} poster={generatedPoster} width={width} height={height} controls playsInline preload="metadata" aria-label={alt}>{alt}</video>;
  }

  const resolved = video
    ? (poster ? optimizeStaticAsset(poster, "", width, height) : undefined)
    : optimizeStaticAsset(src, alt, width, height);
  if (!resolved) {
    if (!video) return null;
    const videoSrc = !src.includes("#") ? `${src}#t=0.001` : src;
    return <video src={videoSrc} width={width ?? 640} height={height ?? 1138} muted playsInline preload="metadata" aria-hidden="true" />;
  }
  // Uploaded media can be served from local API routes, blob previews, or Cloudflare R2.
  // Static assets under /assets/ use native Next.js / Cloudflare Images optimization via getImageProps().
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={resolved.src} srcSet={resolved.srcSet} alt={video ? "" : alt} width={width ?? 640} height={height ?? 1138} loading="lazy" decoding="async" />;
}
