import { env } from "cloudflare:workers";

export function workerDatabaseBinding() {
  if (!env.HYPERDRIVE) throw new Error("Configure the HYPERDRIVE database binding for Cloudflare Workers.");
  return env.HYPERDRIVE;
}
