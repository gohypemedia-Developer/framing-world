"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { permissionErrorMessage } from "@/lib/server/dal/auth"
import {
  createBlog,
  deleteBlogs,
  toggleBlogPublished,
  updateBlog,
} from "@/lib/server/services/blogs"
import { blogInputSchema } from "@/lib/validations/blog"

export type BlogActionState =
  | { status: "success"; blogId: string; slug: string }
  | {
      status: "error"
      message: string
      fields?: Record<string, string[] | undefined>
    }

function revalidateBlogPaths(blogId?: string, slug?: string) {
  revalidatePath("/blogs/news")
  if (slug) {
    revalidatePath(`/blogs/news/${slug}`)
  }
  revalidatePath("/dashboard/blogs")
  revalidatePath("/dashboard/blogs/new")
  if (blogId) {
    revalidatePath(`/dashboard/blogs/${blogId}`)
  }
}

function mutationError(error: unknown) {
  const denied = permissionErrorMessage(error)
  if (denied) return denied
  if (error instanceof Error) {
    if (error.message === "Unauthorized") return "Sign in to continue."
    if (error.message === "Forbidden") return "Administrator access is required."
    if (error.message === "SuperAdminRequired") return "Only a full administrator can do this."
    if (error.message === "Blog post not found.") return error.message
  }
  return "The blog post could not be saved. Try again."
}

export async function createBlogAction(input: unknown): Promise<BlogActionState> {
  const parsed = blogInputSchema.safeParse(input)
  if (!parsed.success) {
    return {
      status: "error",
      message: "Check the highlighted fields.",
      fields: z.flattenError(parsed.error).fieldErrors,
    }
  }

  try {
    const blog = await createBlog(parsed.data)
    revalidateBlogPaths(blog.id, blog.slug)
    return { status: "success", blogId: blog.id, slug: blog.slug }
  } catch (error) {
    return { status: "error", message: mutationError(error) }
  }
}

export async function updateBlogAction(blogId: string, input: unknown): Promise<BlogActionState> {
  const id = z.string().trim().min(1).safeParse(blogId)
  const parsed = blogInputSchema.safeParse(input)

  if (!id.success || !parsed.success) {
    return {
      status: "error",
      message: "Check the highlighted fields.",
      fields: parsed.success ? undefined : z.flattenError(parsed.error).fieldErrors,
    }
  }

  try {
    const blog = await updateBlog(id.data, parsed.data)
    revalidateBlogPaths(blog.id, blog.slug)
    return { status: "success", blogId: blog.id, slug: blog.slug }
  } catch (error) {
    return { status: "error", message: mutationError(error) }
  }
}

export async function toggleBlogPublishedAction(
  blogId: string,
  isPublished: boolean,
): Promise<{ success: true } | { success: false; message: string }> {
  const id = z.string().trim().min(1).safeParse(blogId)
  if (!id.success) {
    return { success: false, message: "Invalid blog post ID." }
  }

  try {
    const updated = await toggleBlogPublished(id.data, Boolean(isPublished))
    revalidateBlogPaths(updated.id, updated.slug)
    return { success: true }
  } catch (error) {
    return { success: false, message: mutationError(error) }
  }
}

export async function deleteBlogsAction(
  blogIds: string[],
): Promise<{ success: true; count: number } | { success: false; message: string }> {
  const ids = z.array(z.string().trim().min(1)).min(1).safeParse(blogIds)
  if (!ids.success) {
    return { success: false, message: "Select at least one blog post to delete." }
  }

  try {
    const count = await deleteBlogs(ids.data)
    revalidateBlogPaths()
    return { success: true, count }
  } catch (error) {
    return { success: false, message: mutationError(error) }
  }
}
