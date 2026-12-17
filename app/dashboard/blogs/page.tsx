import type { Metadata } from "next"

import { AppSidebar } from "@/components/admin-dashboard/app-sidebar"
import { BlogManager } from "@/components/admin-dashboard/blog-manager"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { listBlogsForAdmin } from "@/lib/server/dal/blogs"

export const metadata: Metadata = {
  title: "Blogs | Framing World Admin",
  description: "Manage blog posts in the Framing World admin dashboard.",
}

export default async function BlogsPage() {
  const blogs = await listBlogsForAdmin()

  return (
    <TooltipProvider>
      <SidebarProvider className="min-h-svh">
        <AppSidebar />
        <SidebarInset>
          <BlogManager initialBlogs={blogs} />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
