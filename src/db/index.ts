import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { cache } from "react";
import { after } from "next/server";
import { workerDatabaseBinding } from "#worker-bindings";
import { z } from "zod";
import * as schema from "./schema";

let database: PostgresJsDatabase<typeof schema> | undefined;

function createWorkerClient(connectionString: string) {
  // Hyperdrive owns the origin pool. Keep each Worker connection request-scoped
  // and close it after rendering so sockets never leak into another request.
  return postgres(connectionString, { prepare: true, fetch_types: false, max: 1, connect_timeout: 10 });
}

const workerDatabase = cache((connectionString: string) => {
  const client = createWorkerClient(connectionString);
  after(() => client.end({ timeout: 5 }));
  return drizzle(client, { schema });
});

export function getDb() {
  const binding = workerDatabaseBinding();
  if (binding) return workerDatabase(binding.connectionString);
  if (database) return database;
  const connectionString = z.string().min(1).parse(process.env.DATABASE_URL);
  const client = postgres(connectionString, { prepare: false, max: 1 });
  database = drizzle(client, { schema });
  return database;
}

// A cache refresh can run after its originating response. Own the connection
// for the lifetime of the refresh instead of scheduling request-scoped cleanup.
export async function withReadDatabase<T>(read: (db: PostgresJsDatabase<typeof schema>) => Promise<T>) {
  const binding = workerDatabaseBinding();
  if (!binding) return read(getDb());
  const client = createWorkerClient(binding.connectionString);
  try {
    return await read(drizzle(client, { schema }));
  } finally {
    await client.end({ timeout: 5 });
  }
}
