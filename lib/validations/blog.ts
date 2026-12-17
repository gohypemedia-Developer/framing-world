import { z } from "zod"

export const blogInputSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(240, "Title is too long."),
  slug: z.string().trim().max(200, "Slug is too long.").optional().default(""),
  shortDescription: z.string().trim().max(1000, "Short description is too long.").optional().default(""),
  content: z.string().trim().min(1, "Full content is required."),
  featuredImage: z.string().trim().max(1000).nullable().optional().default(null),
  category: z.string().trim().max(120, "Category is too long.").optional().default(""),
  author: z.string().trim().max(120, "Author is too long.").optional().default("Framing World"),
  seoTitle: z.string().trim().max(240, "SEO title is too long.").optional().default(""),
  seoDescription: z.string().trim().max(500, "SEO description is too long.").optional().default(""),
  isPublished: z.boolean().default(false),
})

export type BlogInput = z.infer<typeof blogInputSchema>
