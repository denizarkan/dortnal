import { mkdir, readdir, stat } from "node:fs/promises";
import { basename, extname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const sourceDirectory = new URL("../public/assets/images/", import.meta.url);
const outputDirectory = new URL("events-gallery/", sourceDirectory);
const widths = [320, 640, 960];
await mkdir(outputDirectory, { recursive: true });
let originalBytes = 0;
let largestBytes = 0;
let totalBytes = 0;
let count = 0;

for (const file of (await readdir(sourceDirectory)).filter(file => /^dortnal_venue_\d+\.(jpg|png|avif)$/.test(file))) {
  const source = new URL(file, sourceDirectory);
  const metadata = await sharp(fileURLToPath(source)).metadata();
  const dimensions = metadata.autoOrient ?? metadata;
  if (!dimensions.width || !dimensions.height || dimensions.height <= dimensions.width) continue;
  originalBytes += (await stat(source)).size;
  const stem = basename(file, extname(file));
  // Resize before encoding; retain the source's portrait framing and strip metadata.
  const master = await sharp(fileURLToPath(source)).autoOrient().resize({ width: 960, withoutEnlargement: true }).raw().toBuffer({ resolveWithObject: true });
  for (const width of widths) {
    const output = new URL(`${stem}-${width}.webp`, outputDirectory);
    const result = await sharp(master.data, { raw: master.info }).resize({ width, withoutEnlargement: true }).webp({ quality: 78, effort: 6 }).toFile(fileURLToPath(output));
    totalBytes += result.size;
    if (width === 960) largestBytes += result.size;
  }
  count++;
}
console.log(`${count} portrait photos; widths: ${widths.join(", ")}px.`);
console.log(`Original sources: ${(originalBytes / 1024 / 1024).toFixed(2)} MiB.`);
console.log(`960px gallery set: ${(largestBytes / 1024).toFixed(0)} KiB; all responsive variants: ${(totalBytes / 1024).toFixed(0)} KiB.`);
