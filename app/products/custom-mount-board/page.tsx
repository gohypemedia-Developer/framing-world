import { FrameVisualizer } from "@/components/visualizer/FrameVisualizer"
import { buildSeoMetadata, STATIC_PAGE_SEO } from "@/lib/seo/excel-seo"

export const metadata = buildSeoMetadata(
  "/products/custom-mount-board",
  STATIC_PAGE_SEO["/products/custom-mount-board"],
)

export default function Page() {
  return (
    <main className="bg-white text-black">
      <FrameVisualizer />
    </main>
  )
}
