import { describe, expect, it } from "vitest";
import { hasSupabaseSessionCookie } from "../../src/lib/auth/session-cookie";

describe("Supabase session presence", () => {
  it("rejects signed-out and unrelated-cookie requests before constructing an auth client", () => {
    expect(hasSupabaseSessionCookie([])).toBe(false);
    expect(hasSupabaseSessionCookie([{ name: "NEXT_LOCALE" }, { name: "sb-project-auth-token-code-verifier" }])).toBe(false);
  });
  it("recognizes ordinary and chunked sessions so they still receive full authentication checks", () => {
    expect(hasSupabaseSessionCookie([{ name: "sb-project-auth-token" }])).toBe(true);
    expect(hasSupabaseSessionCookie([{ name: "sb-project-auth-token.0" }, { name: "sb-project-auth-token.1" }])).toBe(true);
  });
});
