import "server-only";
import { workerDatabaseBinding } from "#worker-bindings";

function databaseConfigured() {
  try {
    return Boolean(workerDatabaseBinding()?.connectionString ?? process.env.DATABASE_URL);
  } catch { return false; }
}

export function adminMode(): "local" | "hosted" | "unconfigured" {
  const values = [databaseConfigured(), process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY];
  if (values.every(Boolean)) return "hosted";
  // Never fall back to local storage in production or a partly configured deployment.
  if (process.env.NODE_ENV === "development" && values.every(value => !value)) return "local";
  return "unconfigured";
}
