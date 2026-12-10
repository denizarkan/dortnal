import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "192.168.1.72"],
  poweredByHeader: false,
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
  images: { loader: "custom", loaderFile: "./src/lib/static-image-loader.ts" },
  // Preserve the incoming URL so locale rewrites stay on the local server.
  skipProxyUrlNormalize: true,
  // Let OpenNext select the database driver's Workers-specific transport.
  serverExternalPackages: ["postgres"],
  outputFileTracingIncludes: {
    "/*": ["./node_modules/postgres/cf/**/*"],
  },
  experimental: { agentUpgrade: "security", serverActions: { bodySizeLimit: "4mb" } },
};

export default withNextIntl(nextConfig);
