import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { AppSidebar } from "@/components/admin-dashboard/app-sidebar"
import { BlogEditor } from "@/components/admin-dashboard/blog-editor"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { getBlogForAdmin } from "@/lib/server/dal/blogs"

export const metadata: Metadata = {
  title: "Edit Blog | Framing World Admin",
  description: "Edit a blog post in the Framing World admin dashboard.",
}

export default async function EditBlogPage({
  params,
}: {
  params: Promise<{ blogId: string }>
}) {
  const { blogId } = await params
  const blog = await getBlogForAdmin(blogId)

  if (!blog) {
    notFound()
  }

  return (
    <TooltipProvider>
      <SidebarProvider className="min-h-svh">
        <AppSidebar />
        <SidebarInset>
          <BlogEditor blog={blog} />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
