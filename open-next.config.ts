import { defineCloudflareConfig } from "@opennextjs/cloudflare";

const config = defineCloudflareConfig();
// Include the ESM tracing files before OpenNext copies and bundles the proxy.
config.buildCommand = "node scripts/build-cloudflare-next.mjs";

export default config;
