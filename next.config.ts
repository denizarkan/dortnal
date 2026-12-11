import { metadataBots } from "./src/lib/metadata-bots.ts";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "192.168.1.72"],
  poweredByHeader: false,
  htmlLimitedBots: metadataBots,
  devIndicators: false,
  reactStrictMode: true,
  async redirects() {
    return [
      { source: "/dortnalinhikayesi", destination: "/hikayemiz", permanent: true },
      { source: "/nedendortnal", destination: "/hikayemiz", permanent: true },
      { source: "/etkinlikprogrami", destination: "/etkinlikler", permanent: true },
      { source: "/urladahayatvar", destination: "/etkinlikler", permanent: true },
      { source: "/yemekicinyasamak", destination: "/restaurant", permanent: true },
      { source: "/iletisim", destination: "/rezervasyon", permanent: true },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
  // Preserve the incoming URL so locale rewrites stay on the local server.
  skipProxyUrlNormalize: true,
  serverExternalPackages: ["postgres"],
  experimental: { agentUpgrade: "security", serverActions: { bodySizeLimit: "4mb" } },
};

export default withNextIntl(nextConfig);
