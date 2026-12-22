import type { Metadata } from "next"

import { ShippingReturnsPolicy } from "@/components/legal/ShippingReturnsPolicy"
import { buildSeoMetadata, STATIC_PAGE_SEO } from "@/lib/seo/excel-seo"

export const dynamic = "force-dynamic"

export const metadata: Metadata = buildSeoMetadata(
  "/returns-policy",
  STATIC_PAGE_SEO["/returns-policy"],
)

export default function ReturnsPolicyPage() {
  return (
    <main className="flex-1 bg-white text-black">
      <ShippingReturnsPolicy />
    </main>
  )
}
