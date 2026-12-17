import type { Metadata } from "next"

import { AppSidebar } from "@/components/admin-dashboard/app-sidebar"
import { BlogEditor } from "@/components/admin-dashboard/blog-editor"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { requirePermission } from "@/lib/server/dal/auth"

export const metadata: Metadata = {
  title: "New Blog | Framing World Admin",
  description: "Create a new blog post in the Framing World admin dashboard.",
}

export default async function NewBlogPage() {
  await requirePermission("blogs.manage")

  return (
    <TooltipProvider>
      <SidebarProvider className="min-h-svh">
        <AppSidebar />
        <SidebarInset>
          <BlogEditor />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
