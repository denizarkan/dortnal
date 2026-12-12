import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { z } from "zod";

function getSupabaseConfig() {
  return z.object({
    url: z.url(),
    publishableKey: z.string().min(1),
  }).parse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
}

export async function createClient() {
  const cookieStore = await cookies();
  const { url, publishableKey } = getSupabaseConfig();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (values) => {
        // Session cookies can be written only in a Server Action or Route Handler.
        // Proxy refreshes cookies before rendering; protected operations check admin access.
        try {
          values.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Next.js rejects cookie mutation while rendering a Server Component.
        }
      },
    },
  });
}
