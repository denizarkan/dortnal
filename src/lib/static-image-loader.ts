import manifest from "@/generated/image-manifest.json";

type Variant = { width: number; src: string };
const images = manifest as Record<string, Variant[]>;

export function imageVariants(src: string) {
  const staticImport = /^\/_next\/static\/media\/([^.]+)\.[^/]+\.(jpe?g|png|avif|webp)$/i.exec(src);
  return images[src] ?? (staticImport ? images[`static:${staticImport[1]}.${staticImport[2]}`] : undefined);
}

export default function staticImageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const variants = imageVariants(src);
  if (!variants) return src;
  return (variants.find(variant => variant.width >= width) ?? variants[variants.length - 1]).src;
}
