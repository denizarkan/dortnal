import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { cache } from "react";
import { after } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { z } from "zod";
import * as schema from "./schema";

let database: PostgresJsDatabase<typeof schema> | undefined;

const workerDatabase = cache((connectionString: string) => {
  // Hyperdrive owns the origin pool. Keep each Worker connection request-scoped
  // and close it after rendering so sockets never leak into another request.
  const client = postgres(connectionString, { prepare: true, fetch_types: false, max: 1, connect_timeout: 10 });
  after(() => client.end({ timeout: 5 }));
  return drizzle(client, { schema });
});

export function getDb() {
  let context;
  try { context = getCloudflareContext(); } catch { /* Regular Next.js / Node.js runtime. */ }
  if (context) {
    const binding = (context.env as { HYPERDRIVE?: { connectionString: string } }).HYPERDRIVE;
    if (!binding) throw new Error("Configure the HYPERDRIVE database binding for Cloudflare Workers.");
    return workerDatabase(binding.connectionString);
  }
  if (database) return database;
  const connectionString = z.string().min(1).parse(process.env.DATABASE_URL);
  const client = postgres(connectionString, { prepare: false, max: 1 });
  database = drizzle(client, { schema });
  return database;
}
