import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ComponentProps } from "react";
import { EventProgrammeButton } from "../../src/components/site/event-programme-button";

// Isolate Next's routing runtime while exercising the actual shared button and Radix Slot.
vi.mock("@/i18n/navigation", async () => {
  const { createElement, forwardRef } = await import("react");
  return { Link: forwardRef<HTMLAnchorElement, ComponentProps<"a"> & { prefetch?: boolean }>((props, ref) => { const { prefetch, ...anchor } = props; void prefetch; return createElement("a", { ...anchor, ref }); }) };
});

describe("homepage event programme button", () => {
  it.each([
    { label: "Yaklaşan Etkinlikler", href: "/events" as const },
    { label: "Rezervasyon Yap", href: "/reservations" as const },
  ])("renders $label as one styled link to $href", ({ label, href }) => {
    const html = renderToStaticMarkup(<EventProgrammeButton label={label} href={href} className="restaurant-button" />);
    expect(html.match(/<a\b/g)).toHaveLength(1);
    expect(html).toContain(`href="${href}"`);
    expect(html).toContain('data-slot="magnetic-glow-button"');
    expect(html).toContain(label);
    expect(html).not.toContain("<button");
  });
});
