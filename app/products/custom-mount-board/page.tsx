import { CustomFramingCalculator } from "@/components/product/CustomFramingCalculator"
import { getFramingSettings } from "@/lib/server/dal/custom-framing"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "Custom Mount Board – Cut to Size | Framing World",
  description: "Configure mount board quality, thickness, artwork size and borders. See the finished size and price, then order online.",
  alternates: { canonical: "/products/custom-mount-board" },
}

export default async function Page() {
  const settings = await getFramingSettings()
  return (
    <main className="bg-white text-black">
      <CustomFramingCalculator kind="mount" settings={settings} />
    </main>
  )
}
