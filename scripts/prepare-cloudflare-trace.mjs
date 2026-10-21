import { copyFile, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// OpenNext #1400: Next traces the CommonJS API, but the proxy bundler selects
// its ESM entry. Add the ESM files to this build artifact without patching npm packages.
const root = fileURLToPath(new URL("../", import.meta.url));
const tracePath = resolve(root, ".next/server/middleware.js.nft.json");
const packagePath = resolve(root, "node_modules/@opentelemetry/api");
const esmPath = resolve(packagePath, "build/esm");
const trace = JSON.parse(await readFile(tracePath, "utf8"));
const paths = [
  resolve(packagePath, "package.json"),
  ...(await readdir(esmPath, { recursive: true }))
    .filter(file => file.endsWith(".js") || file.endsWith(".json"))
    .map(file => resolve(esmPath, file)),
];
if (!paths.includes(resolve(esmPath, "index.js"))) throw new Error("OpenTelemetry ESM entry is missing.");
const files = new Set(trace.files);
for (const file of paths) {
  files.add(relative(dirname(tracePath), file).replaceAll("\\", "/"));
  // OpenNext copies from Next's standalone output, which was produced before
  // this trace repair. Supply the matching source files there as well.
  const standaloneFile = resolve(root, ".next/standalone", relative(root, file));
  await mkdir(dirname(standaloneFile), { recursive: true });
  await copyFile(file, standaloneFile);
}
const added = files.size - trace.files.length;
if (added) {
  trace.files = [...files];
  // Next's optional hashes describe the original list; retain the standard NFT
  // format and existing symlink indexes after appending our extra files.
  delete trace.fileHashes;
  delete trace.entryHash;
  await writeFile(tracePath, JSON.stringify(trace));
}
console.log(`Cloudflare middleware trace: included ${added} additional OpenTelemetry files.`);
