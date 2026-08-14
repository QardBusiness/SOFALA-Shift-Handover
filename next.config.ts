import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    `*.${process.env.REPLIT_DEV_DOMAIN}`,
    "*.replit.dev",
    "*.spock.replit.dev",
  ].filter(Boolean) as string[],
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:3001/api/:path*",
      },
    ];
  },
};

export default nextConfig;
