import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer";
import { createHash } from "node:crypto";
import { patchCssModules } from "vite-css-modules";
import path from "node:path";

import { publicEnv } from "./public-env.ts";

export default defineConfig({
  define: {
    "process.env.NEXT_PUBLIC_SITE_URL": JSON.stringify(publicEnv.NEXT_PUBLIC_SITE_URL),
    "process.env.NEXT_PUBLIC_SUPABASE_URL": JSON.stringify(publicEnv.NEXT_PUBLIC_SUPABASE_URL),
    "process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
  },
  plugins: [
    patchCssModules({ exportMode: "default" }),
    vinext({
      images: { optimizer: imagesOptimizer() },
    }),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
  css: {
    modules: {
      generateScopedName(name: string, filename: string) {
        const relativePath = path.relative(import.meta.dirname, filename.replace(/\?.*$/, "")).replaceAll("\\", "/");
        return `__${name}_${createHash("sha256").update(relativePath).digest("hex").slice(0, 7)}`;
      },
    },
  },
});
