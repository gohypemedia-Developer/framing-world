import { CustomFramingCalculator } from "@/components/product/CustomFramingCalculator"
import { buildSeoMetadata, STATIC_PAGE_SEO } from "@/lib/seo/excel-seo"
import { getFramingSettings } from "@/lib/server/dal/custom-framing"

export const dynamic = "force-dynamic"

export const metadata = buildSeoMetadata(
  "/products/custom-stretcher",
  STATIC_PAGE_SEO["/products/custom-stretcher"],
)

export default async function Page() {
  const settings = await getFramingSettings()
  return (
    <main className="bg-white text-black">
      <CustomFramingCalculator kind="stretcher" settings={settings} />
    </main>
  )
}
