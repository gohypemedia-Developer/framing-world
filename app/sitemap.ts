import type { MetadataRoute } from "next"

import { listBlogArticles, listInfoPages } from "@/lib/framingworld-content"
import { listSeoEntries, type SeoBlogEntry, type SeoEntry } from "@/lib/server/dal/seo"
import { listPublishedCollectionsWithImages, listPublishedProducts } from "@/lib/store/catalog"
import { getSiteUrl } from "@/lib/store/site"

export const dynamic = "force-dynamic"

/**
 * Every indexable URL. Pages blocked in robots.ts (checkout, cart, account,
 * /returns form…) and duplicates (/shop = /collections/shop) are left out.
 * Products, collections and blogs come from the database, so anything
 * published in the dashboard appears here automatically with its lastModified date.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl()

  let products: Array<Pick<SeoEntry, "slug"> & { updatedAt?: Date }>
  let collections: Array<Pick<SeoEntry, "slug"> & { updatedAt?: Date }>
  let dbBlogs: SeoBlogEntry[] = []

  try {
    ;({ products, collections, blogs: dbBlogs } = await listSeoEntries())
  } catch (error) {
    // Database unreachable: fall back to the bundled catalogue (no dates).
    console.error("[sitemap] using catalogue fallback:", error)
    ;[products, collections] = await Promise.all([
      listPublishedProducts(),
      listPublishedCollectionsWithImages(),
    ])
  }

  const staticBlogs = listBlogArticles()
  const dbBlogSlugs = new Set(dbBlogs.map((b) => b.slug))
  const allBlogEntries: MetadataRoute.Sitemap = [
    ...dbBlogs.map((blog) => ({
      url: `${siteUrl}/blogs/news/${blog.slug}`,
      lastModified: blog.updatedAt || blog.publishedAt || undefined,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...staticBlogs
      .filter((article) => !dbBlogSlugs.has(article.slug))
      .map((article) => ({
        url: `${siteUrl}/blogs/news/${article.slug}`,
        ...(article.publishedAt ? { lastModified: new Date(`${article.publishedAt}T00:00:00Z`) } : {}),
        changeFrequency: "yearly" as const,
        priority: 0.5,
      })),
  ]

  const latestBlogDate =
    dbBlogs[0]?.updatedAt ??
    dbBlogs[0]?.publishedAt ??
    (staticBlogs[0]?.publishedAt ? new Date(`${staticBlogs[0].publishedAt}T00:00:00Z`) : undefined)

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
    {
      url: `${siteUrl}/blogs/news`,
      ...(latestBlogDate ? { lastModified: latestBlogDate } : {}),
      changeFrequency: "weekly",
      priority: 0.6,
    },
    ...allBlogEntries,
    { url: `${siteUrl}/returns-policy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ]

  // These have their own hand-built pages, listed above.
  const handBuilt = new Set(["shop", "custom-mount-board", "custom-stretcher"])

  const combined: MetadataRoute.Sitemap = [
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

  // Deduplicate by canonical URL while preserving first-seen order.
  const seen = new Set<string>()
  return combined.filter((entry) => {
    if (seen.has(entry.url)) return false
    seen.add(entry.url)
    return true
  })
}
