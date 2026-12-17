import "server-only"

import { Prisma } from "@/generated/prisma/client"
import { assertPermission } from "@/lib/server/dal/auth"
import { getPrisma } from "@/lib/server/db"
import type { BlogInput } from "@/lib/validations/blog"

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180)
}

async function createAvailableSlug(
  tx: Prisma.TransactionClient,
  requestedSlug: string,
  excludingBlogId?: string,
) {
  const baseSlug = slugify(requestedSlug) || "blog-post"
  const matching = await tx.blogPost.findMany({
    where: {
      ...(excludingBlogId ? { id: { not: excludingBlogId } } : {}),
      OR: [{ slug: baseSlug }, { slug: { startsWith: `${baseSlug}-` } }],
    },
    select: { slug: true },
  })
  const used = new Set(matching.map((b) => b.slug))

  if (!used.has(baseSlug)) return baseSlug

  let suffix = 2
  while (used.has(`${baseSlug}-${suffix}`)) {
    suffix += 1
  }
  return `${baseSlug}-${suffix}`
}

export async function createBlog(input: BlogInput) {
  await assertPermission("blogs.manage")

  return getPrisma().$transaction(async (tx) => {
    const slug = await createAvailableSlug(tx, input.slug || input.title)
    return tx.blogPost.create({
      data: {
        title: input.title,
        slug,
        shortDescription: input.shortDescription,
        content: input.content,
        featuredImage: input.featuredImage || null,
        category: input.category,
        author: input.author || "Framing World",
        seoTitle: input.seoTitle || null,
        seoDescription: input.seoDescription || null,
        isPublished: input.isPublished,
        publishedAt: input.isPublished ? new Date() : null,
      },
      select: { id: true, slug: true },
    })
  })
}

export async function updateBlog(blogId: string, input: BlogInput) {
  await assertPermission("blogs.manage")

  return getPrisma().$transaction(async (tx) => {
    const existing = await tx.blogPost.findUnique({
      where: { id: blogId },
      select: { id: true, slug: true, publishedAt: true },
    })
    if (!existing) {
      throw new Error("Blog post not found.")
    }

    const slug = await createAvailableSlug(tx, input.slug || input.title, blogId)
    return tx.blogPost.update({
      where: { id: blogId },
      data: {
        title: input.title,
        slug,
        shortDescription: input.shortDescription,
        content: input.content,
        featuredImage: input.featuredImage || null,
        category: input.category,
        author: input.author || "Framing World",
        seoTitle: input.seoTitle || null,
        seoDescription: input.seoDescription || null,
        isPublished: input.isPublished,
        publishedAt: input.isPublished ? (existing.publishedAt ?? new Date()) : existing.publishedAt,
      },
      select: { id: true, slug: true },
    })
  })
}

export async function toggleBlogPublished(blogId: string, isPublished: boolean) {
  await assertPermission("blogs.manage")

  const existing = await getPrisma().blogPost.findUnique({
    where: { id: blogId },
    select: { id: true, slug: true, publishedAt: true },
  })
  if (!existing) {
    throw new Error("Blog post not found.")
  }

  return getPrisma().blogPost.update({
    where: { id: blogId },
    data: {
      isPublished,
      publishedAt: isPublished ? (existing.publishedAt ?? new Date()) : existing.publishedAt,
    },
    select: { id: true, slug: true, isPublished: true },
  })
}

export async function deleteBlogs(blogIds: string[]) {
  await assertPermission("blogs.delete")

  const result = await getPrisma().blogPost.deleteMany({
    where: { id: { in: blogIds } },
  })
  return result.count
}
