import type { Metadata } from "next"

import { StudioServices } from "@/components/home/StudioServices"
import { STUDIO_SERVICES } from "@/lib/services"

import { buildSeoMetadata, STATIC_PAGE_SEO } from "@/lib/seo/excel-seo"

export const metadata: Metadata = buildSeoMetadata("/services", STATIC_PAGE_SEO["/services"])

export default function ServicesPage() {
  return (
    <main className="flex-1 bg-white">
      <StudioServices services={STUDIO_SERVICES} full variant="editorial" />
    </main>
  )
}
