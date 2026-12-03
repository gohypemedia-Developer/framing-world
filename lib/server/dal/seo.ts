import "server-only"

import { getPrisma } from "@/lib/server/db"

export type SeoEntry = { slug: string; title: string; updatedAt: Date }

/**
 * Live products and published collections with their real last-updated
 * dates, for sitemap.xml and llms.txt. Draft/archived products and
 * unpublished collections are left out.
 */
export async function listSeoEntries(): Promise<{ products: SeoEntry[]; collections: SeoEntry[] }> {
  const prisma = getPrisma()
  const [products, collections] = await Promise.all([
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
  ])
  return { products, collections }
}
