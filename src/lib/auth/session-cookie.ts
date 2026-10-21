// Presence is only a fast rejection check. Identity and admin access must still
// be verified with Supabase and the database whenever a session cookie exists.
export function hasSupabaseSessionCookie(cookies: { name: string }[]) {
  return cookies.some(cookie => /^sb-.+-auth-token(?:\.\d+)?$/.test(cookie.name));
}
