import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { cache } from "react";
import { after } from "next/server";
import { workerDatabaseBinding } from "#worker-bindings";
import { z } from "zod";
import * as schema from "./schema";

type HyperdriveLike = {
  connectionString: string;
  host?: string;
  port?: number;
  user?: string;
  password?: string;
  database?: string;
};

let database: PostgresJsDatabase<typeof schema> | undefined;

function createWorkerClient(binding: HyperdriveLike) {
  // Hyperdrive owns the origin pool. Keep each Worker connection request-scoped
  // and close it after rendering so sockets never leak into another request.
  const options = { prepare: true, fetch_types: false, max: 1, connect_timeout: 10 } as const;
  if (binding.host && binding.user && binding.database) {
    return postgres({
      host: binding.host,
      port: binding.port ?? 5432,
      user: binding.user,
      password: binding.password ?? "",
      database: binding.database,
      ...options,
    });
  }
  return postgres(binding.connectionString, options);
}

const workerDatabase = cache((binding: HyperdriveLike) => {
  const client = createWorkerClient(binding);
  after(() => client.end({ timeout: 5 }));
  return drizzle(client, { schema });
});

export function getDb() {
  const binding = workerDatabaseBinding();
  if (binding) return workerDatabase(binding);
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
  const client = createWorkerClient(binding);
  try {
    return await read(drizzle(client, { schema }));
  } finally {
    await client.end({ timeout: 5 });
  }
}
