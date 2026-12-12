import { env } from "cloudflare:workers";

export function workerDatabaseBinding() {
  if (!env.HYPERDRIVE) throw new Error("Configure the HYPERDRIVE database binding for Cloudflare Workers.");
  return env.HYPERDRIVE;
}

export function workerMediaBucket() {
  if (!env.EVENT_MEDIA) throw new Error("Configure the EVENT_MEDIA R2 bucket binding for Cloudflare Workers.");
  return env.EVENT_MEDIA;
}
