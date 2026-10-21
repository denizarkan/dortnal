import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ worker: false, binding: undefined as undefined | { connectionString: string } }));
vi.mock("server-only", () => ({}));
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: () => {
    if (!state.worker) throw new Error("Not running in a Worker");
    return { env: { HYPERDRIVE: state.binding } };
  },
}));
import { adminMode } from "../../src/lib/admin/mode";

beforeEach(() => {
  state.worker = false;
  state.binding = undefined;
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("DATABASE_URL", "");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_example");
});
afterEach(() => vi.unstubAllEnvs());

describe("production database configuration", () => {
  it("enables hosted admin through Hyperdrive without copying origin credentials into the Worker", () => {
    state.worker = true;
    state.binding = { connectionString: "postgres://runtime@hyperdrive.internal/database" };
    expect(adminMode()).toBe("hosted");
  });
  it("keeps incomplete production configuration closed", () => {
    state.worker = true;
    expect(adminMode()).toBe("unconfigured");
    state.binding = { connectionString: "postgres://runtime@hyperdrive.internal/database" };
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");
    expect(adminMode()).toBe("unconfigured");
  });
  it("preserves the regular Node.js connection path", () => {
    vi.stubEnv("DATABASE_URL", "postgres://runtime@localhost/database");
    expect(adminMode()).toBe("hosted");
  });
});
