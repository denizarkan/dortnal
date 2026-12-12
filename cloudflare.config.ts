import { existsSync, readFileSync } from "node:fs";
import { bindings, defineConfig, defineWorker } from "cf/config";

import { publicEnv } from "./public-env.ts";

function localEnvValue(key: string): string | undefined {
  if (process.env[key]) return process.env[key];
  if (!existsSync(".env.local")) return undefined;
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1 || trimmed.slice(0, eq).trim() !== key) continue;
    return trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
  }
  return undefined;
}

const localDatabaseUrl =
  localEnvValue("DATABASE_URL") ||
  localEnvValue("DATABASE_MIGRATION_URL") ||
  "postgres://postgres:postgres@127.0.0.1:5432/dortnal";

export default defineConfig({
  worker: defineWorker({
    name: "dortnal",
    entrypoint: "./worker/index.ts",
    compatibilityDate: "2026-10-19",
    compatibilityFlags: ["nodejs_compat", "global_fetch_strictly_public"],
    observability: { enabled: true },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/assets/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      WORKER_VERSION: bindings.versionMetadata(),
      HYPERDRIVE: bindings.hyperdrive({
        id: "484f306ecea440dd8b481ddcf3af4341",
        dev: { connectionString: localDatabaseUrl },
      }),
      NEXT_PUBLIC_SITE_URL: bindings.text(publicEnv.NEXT_PUBLIC_SITE_URL),
      NEXT_PUBLIC_SUPABASE_URL: bindings.text(publicEnv.NEXT_PUBLIC_SUPABASE_URL),
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: bindings.text(publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
      EVENT_MEDIA: bindings.r2({ name: "dortnal-media" }),
      IMAGES: bindings.images(),
    },
  }),
});
