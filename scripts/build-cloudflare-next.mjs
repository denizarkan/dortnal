import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
await import("./optimize-images.mjs");
const require = createRequire(import.meta.url);
const config = JSON.parse(await readFile(new URL("../wrangler.jsonc", import.meta.url), "utf8"));
const env = { ...process.env };
// Next.js inlines public settings at build time; Wrangler supplies them again
// at runtime. Keep local `next dev` independent until its hosted setup is ready.
for (const [name, value] of Object.entries(config.vars ?? {})) {
  if (name.startsWith("NEXT_PUBLIC_") && !env[name]) env[name] = String(value);
}
const result = spawnSync(process.execPath, [require.resolve("next/dist/bin/next"), "build"], {
  cwd: root, env, stdio: "inherit", windowsHide: true,
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
await import("./prepare-cloudflare-trace.mjs");
await writeFile(new URL("../.open-next/cache-version.json", import.meta.url), JSON.stringify({ id: (await readFile(new URL("../.next/BUILD_ID", import.meta.url), "utf8")).trim() }));
