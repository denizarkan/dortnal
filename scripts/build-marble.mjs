import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

// Keep the vector source; ship a compact texture so reveals do not render its paths.
// The CSS luminance masks and button multiply blend still control the colors.
const source = new URL("../public/assets/images/marble.svg", import.meta.url);
const output = new URL("../public/assets/images/marble.webp", import.meta.url);
const svg = await readFile(source);
const webp = await sharp(svg, { density: 72 })
  .webp({ quality: 85, alphaQuality: 100, effort: 6 })
  .toBuffer();
await writeFile(output, webp);
console.log(
  "Marble texture: " + svg.length + " → " + webp.length + " bytes (" +
  ((1 - webp.length / svg.length) * 100).toFixed(1) + "% smaller)",
);
