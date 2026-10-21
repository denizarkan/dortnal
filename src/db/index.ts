import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { z } from "zod";
import * as schema from "./schema";

let database: PostgresJsDatabase<typeof schema> | undefined;

export function getDb() {
  if (database) return database;
  const connectionString = z.string().min(1).parse(process.env.DATABASE_URL);
  const client = postgres(connectionString, { prepare: false, max: 1 });
  database = drizzle(client, { schema });
  return database;
}
