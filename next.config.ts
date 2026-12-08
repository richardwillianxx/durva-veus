import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/security-headers";

const isDev = process.env.NODE_ENV !== "production";
const imageHost = process.env.NEXT_PUBLIC_IMAGES_URL;
const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: imageHost ? [new URL(`${imageHost.replace(/\/$/, "")}/**`)] : [],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders({
          isDev,
          imageHosts: imageHost ? [new URL(imageHost).origin] : [],
          sentryHost: sentryDsn ? `https://${new URL(sentryDsn).host}` : undefined,
        }),
      },
    ];
  },
};

export default nextConfig;
