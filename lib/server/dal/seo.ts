import "server-only"

import { getPrisma } from "@/lib/server/db"

export type SeoEntry = { slug: string; title: string; updatedAt: Date }
export type SeoBlogEntry = {
  slug: string
  title: string
  publishedAt: Date | null
  updatedAt: Date
}

/**
 * Live products, published collections, and published blogs with their real
 * last-updated dates, for sitemap.xml and llms.txt. Draft/archived products
 * and unpublished collections/blogs are left out.
 */
export async function listSeoEntries(): Promise<{
  products: SeoEntry[]
  collections: SeoEntry[]
  blogs: SeoBlogEntry[]
}> {
  const prisma = getPrisma()
  const [products, collections, blogs] = await Promise.all([
    prisma.product.findMany({
      where: { status: "ACTIVE" },
      orderBy: { updatedAt: "desc" },
      select: { slug: true, title: true, updatedAt: true },
    }),
    prisma.collection.findMany({
      where: { isPublished: true },
      orderBy: { title: "asc" },
      select: { slug: true, title: true, updatedAt: true },
    }),
    prisma.blogPost.findMany({
      where: { isPublished: true },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      select: { slug: true, title: true, publishedAt: true, updatedAt: true },
    }),
  ])
  return { products, collections, blogs }
}
