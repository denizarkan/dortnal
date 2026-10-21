import "server-only";
export function adminMode(): "local" | "hosted" | "unconfigured" {
  const values = [process.env.DATABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY];
  if (values.every(Boolean)) return "hosted";
  // Never fall back to local storage in production or a partly configured deployment.
  if (process.env.NODE_ENV === "development" && values.every(value => !value)) return "local";
  return "unconfigured";
}
