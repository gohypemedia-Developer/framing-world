import type { Metadata } from "next"

import { AppSidebar } from "@/components/admin-dashboard/app-sidebar"
import { CustomFramingSettings } from "@/components/admin-dashboard/custom-framing-settings"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { requirePermission } from "@/lib/server/dal/auth"
import { getFramingProcess, getFramingSettings } from "@/lib/server/dal/custom-framing"

export const metadata: Metadata = {
  title: "Custom framing | Framing World Admin",
  description: "Rates, size limits and support rules for custom mount boards and stretchers.",
}

export const dynamic = "force-dynamic"

export default async function CustomFramingPage() {
  await requirePermission("products.view")
  const [settings, process] = await Promise.all([getFramingSettings(), getFramingProcess()])

  return (
    <TooltipProvider>
      <SidebarProvider className="min-h-svh">
        <AppSidebar />
        <SidebarInset>
          <CustomFramingSettings initialSettings={settings} initialProcess={process} />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
