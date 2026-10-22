import { createHash } from "node:crypto";
import { access, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("../", import.meta.url));
const assets = join(root, "public/assets");
const output = join(assets, "optimized");
await mkdir(output, { recursive: true });
await mkdir(join(root, "src/generated"), { recursive: true });
// The originals remain available. These content-hashed variants are generated
// once at build time instead of invoking the Worker for every image request.
const manifest = {};
let generated = 0;
let originals = 0;
for (const folder of ["images", "logos", "videos", "illustrations"]) {
  for (const file of (await readdir(join(assets, folder))).sort()) {
    if (!/\.(jpe?g|png|avif|webp)$/i.test(file)) continue;
    originals++;
    const input = await readFile(join(assets, folder, file));
    const metadata = await sharp(input).metadata();
    const originalWidth = metadata.autoOrient?.width ?? metadata.width;
    const widths = [...new Set([256, 384, 640, 960, 1280, 1920].map(width => Math.min(width, originalWidth)))];
    const hash = createHash("sha256").update(input).update("webp-78-v1").digest("hex").slice(0, 16);
    const stem = basename(file, extname(file));
    const variants = [];
    for (const width of widths) {
      const name = `${stem}-${hash}-${width}.webp`;
      const target = join(output, name);
      try { await access(target); }
      catch {
        await sharp(input).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(target);
        generated++;
      }
      variants.push({ width, src: `/assets/optimized/${name}` });
    }
    manifest[`/assets/${folder}/${file}`] = variants;
    // Next static imports add a content hash to the original basename.
    manifest[`static:${file}`] = variants;
  }
}
await writeFile(join(root, "src/generated/image-manifest.json"), JSON.stringify(manifest));
console.log(`Static images: ${generated} variants generated; ${originals} originals indexed.`);
