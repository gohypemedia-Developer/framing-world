import type { Metadata } from "next"

import { buildSeoMetadata, STATIC_PAGE_SEO } from "@/lib/seo/excel-seo"

export { default } from "../page"

export const dynamic = "force-dynamic"

export const metadata: Metadata = buildSeoMetadata(
  "/collections/shop",
  STATIC_PAGE_SEO["/collections/shop"],
)
