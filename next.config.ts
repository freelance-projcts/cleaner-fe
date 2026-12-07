import type { NextConfig } from "next";

import { PEXELS_IMAGE_PATTERN } from "./constants/landing";

// The backend (cleaner-be) expects same-origin requests for its http-only
// session cookie. Proxying "/api/*" here means the browser always talks to
// this app's own origin, and the cookie just works.
const BACKEND_ORIGIN = process.env.BACKEND_ORIGIN ?? "http://localhost:3000";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [PEXELS_IMAGE_PATTERN],
    qualities: [75],
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_ORIGIN}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
