import type { MetadataRoute } from "next"

import { listBlogArticles, listInfoPages } from "@/lib/framingworld-content"
import { listSeoEntries, type SeoEntry } from "@/lib/server/dal/seo"
import { listPublishedCollectionsWithImages, listPublishedProducts } from "@/lib/store/catalog"
import { getSiteUrl } from "@/lib/store/site"

export const dynamic = "force-dynamic"

/**
 * Every indexable URL. Pages blocked in robots.ts (checkout, cart, account,
 * /returns form…) and duplicates (/shop = /collections/shop) are left out.
 * Products and collections come from the database, so anything published in
 * the dashboard appears here automatically, with its real last-updated date.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl()

  const staticPages: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/collections/shop`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/services`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/products/custom-mount-board`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/products/custom-stretcher`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/papers`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/size-guide`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${siteUrl}/quote`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${siteUrl}/contact`, changeFrequency: "monthly", priority: 0.5 },
    ...listInfoPages()
      .filter((page) => page.slug !== "contact")
      .map((page) => ({
        url: `${siteUrl}/pages/${page.slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
    { url: `${siteUrl}/blogs/news`, changeFrequency: "weekly", priority: 0.6 },
    ...listBlogArticles().map((article) => ({
      url: `${siteUrl}/blogs/news/${article.slug}`,
      ...(article.publishedAt ? { lastModified: new Date(`${article.publishedAt}T00:00:00Z`) } : {}),
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
    { url: `${siteUrl}/returns-policy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ]

  let products: Array<Pick<SeoEntry, "slug"> & { updatedAt?: Date }>
  let collections: Array<Pick<SeoEntry, "slug"> & { updatedAt?: Date }>
  try {
    ;({ products, collections } = await listSeoEntries())
  } catch (error) {
    // Database unreachable: fall back to the bundled catalogue (no dates).
    console.error("[sitemap] using catalogue fallback:", error)
    ;[products, collections] = await Promise.all([listPublishedProducts(), listPublishedCollectionsWithImages()])
  }

  // These have their own hand-built pages, listed above.
  const handBuilt = new Set(["shop", "custom-mount-board", "custom-stretcher"])

  return [
    ...staticPages,
    ...collections
      .filter((collection) => !handBuilt.has(collection.slug))
      .map((collection) => ({
        url: `${siteUrl}/collections/${collection.slug}`,
        ...(collection.updatedAt ? { lastModified: collection.updatedAt } : {}),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ...products
      .filter((product) => !handBuilt.has(product.slug))
      .map((product) => ({
        url: `${siteUrl}/products/${product.slug}`,
        ...(product.updatedAt ? { lastModified: product.updatedAt } : {}),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
  ]
}
