import type { NextConfig } from "next";
import path from "node:path";

import { PRODUCT_SLUG_REDIRECTS } from "./lib/product-slug-redirects";

const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    return [
      { source: "/collections", destination: "/collections/shop", permanent: true },
      // Banners saved in admin may still point at the old "/products" listing.
      { source: "/products", destination: "/shop", permanent: false },
      // URLs from the previous Shopify storefront.
      { source: "/collections/all", destination: "/shop", permanent: true },
      { source: "/policies/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/blogs", destination: "/blogs/news", permanent: true },
      { source: "/account/login", destination: "/login", permanent: true },
      { source: "/account/register", destination: "/signin", permanent: true },
      // Product URLs cleaned up for SEO ("-copy" duplicates and misspellings).
      ...Object.entries(PRODUCT_SLUG_REDIRECTS).map(([from, to]) => ({
        source: `/products/${from}`,
        destination: `/products/${to}`,
        permanent: true,
      })),
    ];
  },
  // Routes that resolve paths under `public/` via process.cwd() make the file
  // tracer copy the whole public folder (~240 MB) into their serverless
  // functions. Those assets are served from the CDN, so keep them out of the
  // traces — otherwise Vercel can't group functions and exceeds plan limits.
  outputFileTracingExcludes: {
    "**/*": [
      "public/**/*",
      ".git/**/*",
      ".next/cache/**/*",
    ],
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    unoptimized: true,
    qualities: [75, 90, 95],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
