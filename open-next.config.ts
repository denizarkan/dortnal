import { defineCloudflareConfig } from "@opennextjs/cloudflare";

const config = defineCloudflareConfig();
// Invoke Next directly rather than npm run build (which builds the Worker).
// Also prepare the ESM tracing files before OpenNext bundles the proxy.
config.buildCommand = "node scripts/build-cloudflare-next.mjs";

export default config;
