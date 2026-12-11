import type { CSSProperties, ImgHTMLAttributes } from "react";
import { preload as preloadImage } from "react-dom";
import staticImageLoader, { imageVariants } from "@/lib/static-image-loader";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "width" | "height"> & {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  preload?: boolean;
  unoptimized?: boolean;
};

export default function StaticImage({ src, alt, width, height, fill, preload, unoptimized, sizes, loading, style, ...props }: Props) {
  const variants = unoptimized ? undefined : imageVariants(src);
  const srcSet = variants?.map(variant => `${variant.src} ${variant.width}w`).join(", ");
  const fallback = variants ? staticImageLoader({ src, width: width ?? 960 }) : src;
  if (preload) preloadImage(fallback, { as: "image", imageSrcSet: srcSet, imageSizes: sizes });
  const imageStyle: CSSProperties | undefined = fill ? { position: "absolute", inset: 0, width: "100%", height: "100%", ...style } : style;
  return <img {...props} alt={alt} width={width} height={height} style={imageStyle}
    decoding="async" loading={loading ?? (preload ? "eager" : "lazy")} sizes={sizes} srcSet={srcSet} src={fallback} />;
}
