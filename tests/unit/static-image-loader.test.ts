import { describe, expect, it } from "vitest";
import loader from "../../src/lib/static-image-loader";

describe("static image delivery", () => {
  it("serves responsive, content-hashed assets without using the runtime image endpoint", () => {
    const small = loader({ src: "/assets/logos/logo.png", width: 240 });
    expect(small).toMatch(/^\/assets\/optimized\/logo-[a-f0-9]+-256\.webp$/);
    expect(loader({ src: "/assets/logos/logo.png", width: 500 })).not.toBe(small);
  });
  it("resolves Next static imports without mixing distinct PNG and JPG source images", () => {
    for (const extension of ["png", "jpg"]) {
      expect(loader({ src: `/_next/static/media/dortnal_venue_11.any-next-hash.${extension}`, width: 960 })).toBe(loader({ src: `/assets/images/dortnal_venue_11.${extension}`, width: 960 }));
    }
    expect(loader({ src: "/assets/images/dortnal_venue_11.png", width: 960 })).not.toBe(loader({ src: "/assets/images/dortnal_venue_11.jpg", width: 960 }));
  });
  it("keeps unknown and newly uploaded media URLs intact", () => {
    const src = "https://test.public.blob.vercel-storage.com/new-upload.webp";
    expect(loader({ src, width: 640 })).toBe(src);
  });
});
