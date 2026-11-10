import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  // Self-contained build for upload hosting: .next/standalone holds the app
  // plus only the dependencies it actually uses.
  output: "standalone",
  poweredByHeader: false,
  images: {
    // No native image optimiser on shared hosting, so images are served as-is.
    unoptimized: true,
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  // Keep one canonical hostname: bare domain redirects to www.
  async redirects() {
    const host = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.drcokenyaririadvocatesllp.africa").host;
    const bare = host.replace(/^www\./, "");
    if (bare === host) return [];
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: bare }],
        destination: `https://${host}/:path*`,
        permanent: true,
      },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
