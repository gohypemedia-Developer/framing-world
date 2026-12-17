import "server-only"

import { requirePermission } from "@/lib/server/dal/auth"
import { getPrisma } from "@/lib/server/db"

export function resolveBlogImageUrl(value: string | null | undefined): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed) return null
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("/")) {
    return trimmed
  }
  if (trimmed.startsWith("uploads/")) {
    return `/${trimmed}`
  }
  const baseUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "")
  return baseUrl ? `${baseUrl}/${trimmed}` : trimmed
}

export type AdminBlogListItem = {
  id: string
  title: string
  slug: string
  shortDescription: string
  featuredImage: string | null
  featuredImageUrl: string | null
  category: string
  author: string
  isPublished: boolean
  publishedAt: string | null
  createdAt: string
  updatedAt: string
}

export type AdminBlogEditor = AdminBlogListItem & {
  content: string
  seoTitle: string
  seoDescription: string
}

export type PublicBlogPost = {
  id: string
  title: string
  slug: string
  shortDescription: string
  content: string
  featuredImageUrl: string | null
  category: string
  author: string
  seoTitle: string | null
  seoDescription: string | null
  publishedAt: string | null
  createdAt: string
}

export async function listBlogsForAdmin(): Promise<AdminBlogListItem[]> {
  await requirePermission("blogs.view")

  const rows = await getPrisma().blogPost.findMany({
    orderBy: [{ updatedAt: "desc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      shortDescription: true,
      featuredImage: true,
      category: true,
      author: true,
      isPublished: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    shortDescription: row.shortDescription,
    featuredImage: row.featuredImage,
    featuredImageUrl: resolveBlogImageUrl(row.featuredImage),
    category: row.category,
    author: row.author,
    isPublished: row.isPublished,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }))
}

export async function getBlogForAdmin(blogId: string): Promise<AdminBlogEditor | null> {
  await requirePermission("blogs.view")

  const row = await getPrisma().blogPost.findUnique({
    where: { id: blogId },
  })

  if (!row) return null

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    shortDescription: row.shortDescription,
    content: row.content,
    featuredImage: row.featuredImage,
    featuredImageUrl: resolveBlogImageUrl(row.featuredImage),
    category: row.category,
    author: row.author,
    seoTitle: row.seoTitle ?? "",
    seoDescription: row.seoDescription ?? "",
    isPublished: row.isPublished,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export async function listPublishedBlogsFromDb(): Promise<PublicBlogPost[]> {
  try {
    const rows = await getPrisma().blogPost.findMany({
      where: { isPublished: true },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    })

    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      shortDescription: row.shortDescription,
      content: row.content,
      featuredImageUrl: resolveBlogImageUrl(row.featuredImage),
      category: row.category,
      author: row.author || "Framing World",
      seoTitle: row.seoTitle,
      seoDescription: row.seoDescription,
      publishedAt: (row.publishedAt ?? row.createdAt).toISOString().slice(0, 10),
      createdAt: row.createdAt.toISOString(),
    }))
  } catch (error) {
    console.error("[blogs] DB listPublishedBlogsFromDb failed:", error)
    return []
  }
}

export async function getPublishedBlogBySlugFromDb(slug: string): Promise<PublicBlogPost | null> {
  try {
    const row = await getPrisma().blogPost.findFirst({
      where: { slug, isPublished: true },
    })
    if (!row) return null

    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      shortDescription: row.shortDescription,
      content: row.content,
      featuredImageUrl: resolveBlogImageUrl(row.featuredImage),
      category: row.category,
      author: row.author || "Framing World",
      seoTitle: row.seoTitle,
      seoDescription: row.seoDescription,
      publishedAt: (row.publishedAt ?? row.createdAt).toISOString().slice(0, 10),
      createdAt: row.createdAt.toISOString(),
    }
  } catch (error) {
    console.error("[blogs] DB getPublishedBlogBySlugFromDb failed:", error)
    return null
  }
}
