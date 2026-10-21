import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "192.168.1.72"],
  poweredByHeader: false,
  devIndicators: false,
  reactStrictMode: true,
  // Preserve the incoming URL so locale rewrites stay on the local server.
  skipProxyUrlNormalize: true,
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
};

export default withNextIntl(nextConfig);
