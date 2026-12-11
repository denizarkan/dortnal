import handler from "vinext/server/fetch-handler";
import { publicResponseCache } from "../src/lib/public-response-cache";

const worker = {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    return publicResponseCache(request, ctx, caches.default, env.WORKER_VERSION.id,
      () => handler.fetch(request, env, ctx));
  },
};

export default worker;
