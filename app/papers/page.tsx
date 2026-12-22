import { PaperCatalogue } from "@/components/storefront/PaperCatalogue"
import { buildSeoMetadata, STATIC_PAGE_SEO } from "@/lib/seo/excel-seo"
import { papers } from "@/lib/studio-content"
export const dynamic = "force-dynamic"
export const metadata = buildSeoMetadata("/papers", STATIC_PAGE_SEO["/papers"])
export default async function Page() { return <main className="bg-white"><PaperCatalogue papers={papers} /></main> }
