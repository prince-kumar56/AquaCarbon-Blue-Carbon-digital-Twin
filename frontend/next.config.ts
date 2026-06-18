import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.mapbox.com" },
      { protocol: "https", hostname: "api.mapbox.com" },
    ],
  },
  transpilePackages: ["mapbox-gl"],
};

export default nextConfig;