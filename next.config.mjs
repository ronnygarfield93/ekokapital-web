const isProd = process.env.NODE_ENV === "production";
const parsedMaxInstallerMb = Number(process.env.MAX_INSTALLER_MB);
const maxInstallerMb =
  Number.isFinite(parsedMaxInstallerMb) && parsedMaxInstallerMb >= 1
    ? Math.min(Math.floor(parsedMaxInstallerMb), 2048)
    : 350;

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  output: "standalone",
  experimental: {
    proxyClientMaxBodySize: `${maxInstallerMb + 20}mb`,
  },
  ...(isProd
    ? {}
    : { allowedDevOrigins: ["192.168.1.116", "10.81.234.161", "192.168.102.13"] }),
  images: {
    unoptimized: true,
  },
  async headers() {
    const noStoreHeaders = [
      {
        key: "Cache-Control",
        value: "no-store, no-cache, must-revalidate, private",
      },
      { key: "Pragma", value: "no-cache" },
      { key: "Expires", value: "0" },
    ];

    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "default-src 'none'; frame-ancestors 'none'",
          },
        ],
      },
      {
        source: "/portal-es-internal",
        headers: [
          ...noStoreHeaders,
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      {
        source: "/portal-es-internal/:path*",
        headers: [
          ...noStoreHeaders,
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      {
        source: "/api/admin/:path*",
        headers: noStoreHeaders,
      },
    ];
  },
};

export default nextConfig;
