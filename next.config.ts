import type { NextConfig } from "next";

// Headers sent with every response. They tell the browser what it must not do.
const securityHeaders = [
  // Do not guess a file's type; trust the Content-Type we send
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Do not allow other sites to show this site inside an iframe (clickjacking)
  { key: "X-Frame-Options", value: "DENY" },
  // Do not send the full URL to other sites when a link is clicked
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // This app never needs the camera, the microphone or the location
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Do not announce "X-Powered-By: Next.js"
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;