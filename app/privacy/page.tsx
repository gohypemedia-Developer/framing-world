import type { Metadata } from "next"

import { PolicyRenderer } from "@/components/legal/PolicyRenderer"
import { buildSeoMetadata, STATIC_PAGE_SEO } from "@/lib/seo/excel-seo"
import { getSiteContent } from "@/lib/store/site"

export const dynamic = "force-dynamic"

export const metadata: Metadata = buildSeoMetadata("/privacy", STATIC_PAGE_SEO["/privacy"])

export default async function PrivacyPage() {
  const { privacyPolicy } = await getSiteContent()

  return (
    <main className="flex-1 bg-white text-black">
      <PolicyRenderer policy={privacyPolicy} />
    </main>
  )
}
