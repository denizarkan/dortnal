"use client";

import { useEffect, useRef, useState } from "react";

type VideoPosterMediaProps = {
  src: string;
  posterSrc?: string;
  posterSrcSet?: string;
  alt: string;
  width?: number;
  height?: number;
  thumbnail: boolean;
};

function withFirstFrameFragment(src: string) {
  return src.includes("#") ? src : `${src}#t=0.001`;
}

function VideoPosterContent({ src, posterSrc, posterSrcSet, alt, width, height, thumbnail }: VideoPosterMediaProps) {
  const [posterFailed, setPosterFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!posterSrc || posterFailed) return;

    if (thumbnail) {
      const image = imgRef.current;
      if (image?.complete && image.naturalWidth === 0) {
        const timer = window.setTimeout(() => setPosterFailed(true), 0);
        return () => window.clearTimeout(timer);
      }
      return;
    }

    if (posterSrc.startsWith("blob:") || posterSrc.startsWith("/assets/")) return;

    let cancelled = false;
    const probe = new Image();
    probe.onerror = () => {
      if (!cancelled) setPosterFailed(true);
    };
    probe.src = posterSrc;
    return () => {
      cancelled = true;
    };
  }, [posterSrc, posterFailed, thumbnail]);

  const activePoster = posterSrc && !posterFailed ? posterSrc : undefined;

  if (!thumbnail) {
    const videoSrc = activePoster ? src : withFirstFrameFragment(src);
    return (
      <video
        src={videoSrc}
        poster={activePoster}
        width={width}
        height={height}
        controls
        playsInline
        preload="metadata"
        aria-label={alt}
      >
        {alt}
      </video>
    );
  }

  if (activePoster) {
    // Captured video poster images are served from local API routes, blob previews, or Cloudflare R2.
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        ref={imgRef}
        src={activePoster}
        srcSet={posterSrcSet}
        alt=""
        width={width ?? 640}
        height={height ?? 1138}
        loading="lazy"
        decoding="async"
        onError={() => setPosterFailed(true)}
      />
    );
  }

  return (
    <video
      src={withFirstFrameFragment(src)}
      width={width ?? 640}
      height={height ?? 1138}
      muted
      playsInline
      preload="metadata"
      tabIndex={-1}
      aria-hidden="true"
    />
  );
}

export function VideoPosterMedia(props: VideoPosterMediaProps) {
  return <VideoPosterContent key={`${props.src}:${props.posterSrc ?? ""}`} {...props} />;
}
