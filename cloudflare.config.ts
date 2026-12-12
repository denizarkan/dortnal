import { bindings, defineConfig, defineWorker } from "cf/config";

import { publicEnv } from "./public-env.ts";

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
        dev: { connectionString: "postgres://postgres:postgres@127.0.0.1:5432/dortnal" },
      }),
      NEXT_PUBLIC_SITE_URL: bindings.text(publicEnv.NEXT_PUBLIC_SITE_URL),
      NEXT_PUBLIC_SUPABASE_URL: bindings.text(publicEnv.NEXT_PUBLIC_SUPABASE_URL),
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: bindings.text(publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
      EVENT_MEDIA: bindings.r2({ name: "dortnal-media" }),
      IMAGES: bindings.images(),
    },
  }),
});
