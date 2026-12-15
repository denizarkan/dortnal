import { getImageProps } from "next/image";
import { isVideoPoster, videoPosterImageUrl } from "@/lib/events/media";
import videoPosters from "@/generated/video-posters.json";
import { VideoPosterMedia } from "./video-poster-media";

function optimizeStaticAsset(src: string, alt: string, width?: number, height?: number) {
  if (!src.startsWith("/assets/")) return { src, srcSet: undefined };
  const { props } = getImageProps({ src, alt, width: width ?? 960, height: height ?? 1200 });
  return { src: props.src, srcSet: props.srcSet };
}

export function EventPoster({ src, alt, width, height, video = isVideoPoster(src), thumbnail = false, poster }: {
  src: string; alt: string; width?: number; height?: number; video?: boolean; thumbnail?: boolean; poster?: string;
}) {
  if (video) {
    const rawPoster = poster ?? (videoPosters as Record<string, string>)[src] ?? videoPosterImageUrl(src) ?? undefined;
    const resolvedPoster = rawPoster ? optimizeStaticAsset(rawPoster, "", width, height) : undefined;
    return (
      <VideoPosterMedia
        src={src}
        posterSrc={resolvedPoster?.src}
        posterSrcSet={resolvedPoster?.srcSet}
        alt={alt}
        width={width}
        height={height}
        thumbnail={thumbnail}
      />
    );
  }

  const resolved = optimizeStaticAsset(src, alt, width, height);
  // Uploaded media can be served from local API routes, blob previews, or Cloudflare R2.
  // Static assets under /assets/ use native Next.js / Cloudflare Images optimization via getImageProps().
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={resolved.src} srcSet={resolved.srcSet} alt={alt} width={width ?? 640} height={height ?? 1138} loading="lazy" decoding="async" />;
}
