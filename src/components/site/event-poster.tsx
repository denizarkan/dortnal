import { isVideoPoster } from "@/lib/events/media";

export function EventPoster({ src, alt, width, height, video = isVideoPoster(src), thumbnail = false }: {
  src: string; alt: string; width?: number; height?: number; video?: boolean; thumbnail?: boolean;
}) {
  if (video) return <video src={src} width={width} height={height} controls={!thumbnail} muted playsInline preload="metadata" aria-label={thumbnail ? undefined : alt} aria-hidden={thumbnail || undefined} tabIndex={thumbnail ? -1 : undefined}>{alt}</video>;
  // Uploaded media can be served from local storage or a public Blob store.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} width={width} height={height} loading="lazy" />;
}
