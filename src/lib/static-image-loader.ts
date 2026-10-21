import manifest from "@/generated/image-manifest.json";

type Variant = { width: number; src: string };
const images = manifest as Record<string, Variant[]>;

export default function staticImageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const staticImport = /^\/_next\/static\/media\/([^.]+)\.[^/]+\.(jpe?g|png|avif|webp)$/i.exec(src);
  const variants = images[src] ?? (staticImport ? images[`static:${staticImport[1]}.${staticImport[2]}`] : undefined);
  if (!variants) return src;
  return (variants.find(variant => variant.width >= width) ?? variants[variants.length - 1]).src;
}
