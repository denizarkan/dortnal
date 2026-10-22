import { isVideoPoster } from "@/lib/events/media";
import staticImageLoader from "@/lib/static-image-loader";
import videoPosters from "@/generated/video-posters.json";

export function EventPoster({ src, alt, width, height, video = isVideoPoster(src), thumbnail = false, fallbackPoster }: {
  src: string; alt: string; width?: number; height?: number; video?: boolean; thumbnail?: boolean; fallbackPoster?: string;
}) {
  if (video) return <video src={src} poster={(videoPosters as Record<string, string>)[src] ?? (fallbackPoster ? staticImageLoader({ src: fallbackPoster, width: width ?? 960 }) : undefined)} width={width} height={height} controls={!thumbnail} muted playsInline preload="none" aria-label={thumbnail ? undefined : alt} aria-hidden={thumbnail || undefined} tabIndex={thumbnail ? -1 : undefined}>{alt}</video>;
  // Uploaded media can be served from local storage or a public Blob store.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={staticImageLoader({ src, width: width ?? 960 })} alt={alt} width={width} height={height} loading="lazy" decoding="async" />;
}
