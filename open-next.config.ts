import { defineCloudflareConfig } from "@opennextjs/cloudflare";

const config = defineCloudflareConfig();
// Include the ESM tracing files before OpenNext copies and bundles the proxy.
config.buildCommand = "npm run build && node scripts/prepare-cloudflare-trace.mjs";

export default config;
