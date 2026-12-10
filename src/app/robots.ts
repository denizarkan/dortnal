import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/tr/admin", "/en/admin", "/api/admin/", "/auth/"],
    },
    sitemap: new URL("/sitemap.xml", siteOrigin).href,
  };
}
