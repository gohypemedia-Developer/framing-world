import { CustomFramingCalculator } from "@/components/product/CustomFramingCalculator"
import { getFramingSettings } from "@/lib/server/dal/custom-framing"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "Custom Canvas Stretcher – Made to Size | Framing World",
  description: "Build a canvas stretcher to your outside dimensions. Support bars are added automatically for larger sizes. See the price and order online.",
  alternates: { canonical: "/products/custom-stretcher" },
}

export default async function Page() {
  const settings = await getFramingSettings()
  return (
    <main className="bg-white text-black">
      <CustomFramingCalculator kind="stretcher" settings={settings} />
    </main>
  )
}
