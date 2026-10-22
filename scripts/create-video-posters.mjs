// Run manually after changing bundled videos; requires Playwright Chromium.
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../", import.meta.url));
const folder = resolve(root, "public/assets/videos");
const files = (await readdir(folder)).filter(file => /\.(mp4|webm)$/.test(file));
const inputs = new Map(files.map(file => [file, { target: join(folder, file), url: `/assets/videos/${file}` }]));
// Local programme videos need the same real first-frame covers as bundled media.
// Only index media referenced by public event records, not the rest of local storage.
try {
  const { events = [] } = JSON.parse(await readFile(join(root, ".local/events.json"), "utf8"));
  for (const event of events) {
    const match = /^\/api\/local-posters\/([a-f0-9-]+\.(?:mp4|webm))$/.exec(event.posterUrl ?? "");
    if (!match) continue;
    const target = join(root, ".local/posters", match[1]);
    await stat(target);
    inputs.set(`local/${match[1]}`, { target, url: event.posterUrl });
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const server = createServer(async (request, response) => {
  const file = decodeURIComponent(new URL(request.url, "http://localhost").pathname.slice(1));
  const input = inputs.get(file);
  if (!input) { response.writeHead(404).end(); return; }
  const target = input.target;
  const { size } = await stat(target);
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? "");
  const start = range ? Number(range[1]) : 0;
  const end = range?.[2] ? Number(range[2]) : size - 1;
  response.writeHead(range ? 206 : 200, { "content-type": file.endsWith(".webm") ? "video/webm" : "video/mp4", "accept-ranges": "bytes", "content-length": end - start + 1, ...(range ? { "content-range": `bytes ${start}-${end}/${size}` } : {}) });
  createReadStream(target, { start, end }).pipe(response);
});
await new Promise(done => server.listen(0, "127.0.0.1", done));
const browser = await chromium.launch({ headless: true });
try {
  await mkdir(join(root, "public/assets/video-posters"), { recursive: true });
  await mkdir(join(root, "src/generated"), { recursive: true });
  const manifest = {};
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  for (const [file, { url }] of inputs) {
    const image = await page.evaluate(async (file) => {
      const video = document.createElement("video");
      video.muted = true;
      video.src = "/" + file;
      await new Promise((done, reject) => { video.onloadedmetadata = done; video.onerror = reject; });
      video.currentTime = Math.min(1, video.duration / 2);
      await new Promise((done, reject) => { video.onseeked = done; video.onerror = reject; });
      const canvas = document.createElement("canvas");
      canvas.width = Math.min(960, video.videoWidth);
      canvas.height = Math.round(canvas.width * video.videoHeight / video.videoWidth);
      canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
      video.removeAttribute("src");
      video.load();
      return canvas.toDataURL("image/webp", .78).split(",")[1];
    }, file);
    const bytes = Buffer.from(image, "base64");
    const name = createHash("sha256").update(bytes).digest("hex").slice(0, 16) + ".webp";
    await writeFile(join(root, "public/assets/video-posters", name), bytes);
    manifest[url] = `/assets/video-posters/${name}`;
  }
  await writeFile(join(root, "src/generated/video-posters.json"), JSON.stringify(manifest));
  console.log(`Created ${inputs.size} lightweight video posters.`);
} finally {
  await browser.close();
  await new Promise(done => server.close(done));
}
