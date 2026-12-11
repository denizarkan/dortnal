import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores([".next/**", ".open-next/**", ".worktrees/**", ".cloudflare/**", ".vinext/**", "dist/**", "tmp/**", ".wrangler/**", "out/**", "next-env.d.ts", ".npm-cache/**", "coverage/**", "playwright-report/**", "test-results/**"]),
]);
