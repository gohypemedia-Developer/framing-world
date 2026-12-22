import { FrameVisualizer } from "@/components/visualizer/FrameVisualizer"

export const metadata = {
  title: "Custom Mount Board – Frame Visualizer | Framing World",
  description:
    "Design your custom frame and mount board online. Upload your photo, choose frame shape, single or double mount, moulding, and preview in 3D or on your wall.",
  alternates: { canonical: "/products/custom-mount-board" },
}

export default function Page() {
  return (
    <main className="bg-white text-black">
      <FrameVisualizer />
    </main>
  )
}
