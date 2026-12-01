import { FramingProcess } from "@/components/home/FramingProcess"
import { getFramingProcess } from "@/lib/server/dal/custom-framing"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "Our Framing Process | Framing World",
  description: "Watch how we frame: consultation, artwork handling, mounting, glazing, framing, finishing, professional packing and dispatch at Framing World.",
  alternates: { canonical: "/pages/process-of-framing" },
}

export default async function Page() {
  const { videos } = await getFramingProcess()
  return (
    <main>
      <FramingProcess full videos={videos} />
    </main>
  )
}
