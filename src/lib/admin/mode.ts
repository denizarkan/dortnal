import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

function databaseConfigured() {
  if (process.env.DATABASE_URL) return true;
  try {
    return !!(getCloudflareContext().env as { HYPERDRIVE?: { connectionString: string } }).HYPERDRIVE?.connectionString;
  } catch { return false; }
}

export function adminMode(): "local" | "hosted" | "unconfigured" {
  const values = [databaseConfigured(), process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY];
  if (values.every(Boolean)) return "hosted";
  // Never fall back to local storage in production or a partly configured deployment.
  if (process.env.NODE_ENV === "development" && values.every(value => !value)) return "local";
  return "unconfigured";
}
