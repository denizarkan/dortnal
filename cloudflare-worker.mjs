import { publicResponseCache } from "./src/lib/public-response-cache.ts";
import version from "./.open-next/cache-version.json";

const worker = {
  async fetch(request, env, context) {
    return publicResponseCache(request, context, caches.default, version.id, async () => {
      const { default: worker } = await import("./.open-next/worker.js");
      return worker.fetch(request, env, context);
    });
  },
};
export default worker;
