import type { MetadataRoute } from "next"

import { getSiteUrl } from "@/lib/store/site"

/**
 * Search engines and AI answer engines are all welcome. They share one rule
 * group so every crawler follows the same rules. /_next/ is never blocked:
 * Google needs those scripts, styles and images to render pages.
 */
const CRAWLERS = [
  "*",
  "Googlebot",
  "Googlebot-Image",
  "Google-Extended",
  "Bingbot",
  "Applebot",
  "Applebot-Extended",
  "DuckDuckBot",
  "DuckAssistBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Meta-ExternalAgent",
  "Amazonbot",
]

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl()

  return {
    rules: [
      {
        userAgent: CRAWLERS,
        allow: "/",
        disallow: [
          // Private, transactional and account pages
          "/checkout",
          "/cart",
          "/wishlist",
          "/login",
          "/signin",
          "/account",
          "/profile",
          "/dashboard",
          "/track-order",
          "/returns$",
          "/api/",
          // Filtered, sorted and internal search URLs (duplicates of collection pages)
          "/*?*sort",
          "/*?*filter",
          "/*?*q=",
          "/search",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
