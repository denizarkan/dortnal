import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
vi.mock("next-intl/middleware", () => ({ default: () => () => { throw new Error("Localized admin must redirect before locale handling"); } }));
describe("Turkish-only admin URLs", () => {
  it("redirects old language-prefixed URLs while preserving the editor and query", async () => {
    // Load the proxy after substituting localization; the canonical redirects need no auth service.
    const { default: proxy } = await import("../../src/proxy");
    for (const locale of ["en", "tr"]) {
      const response = await proxy(new NextRequest(`http://localhost:3000/${locale}/admin/events/new?return=1`));
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("http://localhost:3000/admin/events/new?return=1");
      expect(response.headers.get("cache-control")).toContain("no-store");
    }
  });
});
